import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import {
  ExternalMeetingQuestions,
  IExternalMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { selectCurrentUser, selectCurrentUserCompany } from '@store/auth.store';
import { Store } from '@ngrx/store';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { SuccessfulMeetingCreationComponent } from '../../components/modal/successful-meeting-creation/successful-meeting-creation.component';
import * as moment from 'moment';
import * as ScheduleActions from '@store/schedule.store';
import { SchedulerSettingComponent } from 'src/app/suite/features/shared/components/scheduler-setting/scheduler-setting.component';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import { sheduleModal } from 'src/app/suite/features/shared/models/project/schedule.model';
import { ScheduleService } from 'src/app/suite/features/shared/services/schedule.service';
import { HttpErrorResponse } from '@angular/common/http';
import { MEETING_BUFFERS } from 'src/app/suite/features/shared/constants/meeting.constant';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  photoURL: string;
  avatarText: string;
}
@Component({
  selector: 'app-create-group-meeting',
  templateUrl: './create-group-meeting.component.html',
  styleUrls: ['./create-group-meeting.component.scss'],
})
export class CreateGroupMeetingComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  otherLists: MeetingTeamMember[] = [];
  OriginalotherLists: MeetingTeamMember[] = [];

  fromDate: Date = new Date();
  toDate: Date = moment(new Date()).add(1, 'day').toDate();
  step: number = 1;
  groupForm!: FormGroup;
  notificationForm!: FormGroup;
  scheduleForm!: FormGroup;
  scheduleEmergencyForm!: FormGroup;

  private: boolean = true;
  //Step three variables
  name: boolean = true;
  isname: boolean = true;
  email: boolean = true;
  isemail: boolean = true;
  location: boolean = true;
  islocation: boolean = true;
  addition: boolean = false;
  isaddition: boolean = false;
  isAvailable: boolean = false;
  scheduledException: boolean = false;
  guests: boolean = true;
  max_guest: number = 3;
  isCustomForm: boolean = false;
  isCustom: boolean = false;
  customFormValue: any;

  confirmation_minutes: string = '30 minutes';
  reminder_minutes: string = '30 minutes';
  follow_up_minutes: string = '30 minutes';
  cancel_minutes: string = '24 hour';

  //Step four variables
  email_confirmation: boolean = true;
  email_reminders: boolean = true;
  email_follow: boolean = true;
  cancellation: boolean = true;

  saveLoading: boolean = false;
  error: boolean = false;
  userId: any;

  timezone: any;
  workingSchedule: any = [];
  emergencySchedule: any = [];
  timeError: string = '';
  type: string = '';
  fromTime: string = '';
  toTime: string = '';
  loaded: boolean = true;
  timeSlots!: any[];
  schedules: any = [];
  meet_types = [
    { id: 'Free', value: 'Free' },
    { id: 'Paid', value: 'Paid' },
  ];

  daysOptions: any = [
    { value: 'Sunday', id: 'Sunday' },
    { value: 'Monday', id: 'Monday' },
    { value: 'Tuesday', id: 'Tuesday' },
    { value: 'Wednesday', id: 'Wednesday' },
    { value: 'Thursday', id: 'Thursday' },
    { value: 'Friday', id: 'Friday' },
    { value: 'Saturday', id: 'Saturday' },
  ];

  readonly timeZones = TIME_ZONES.map(({ id: key, name, value }) => ({
    key,
    value: `${name} (GMT ${value})`,
  }));
  finalPayload = [];
  buffers = MEETING_BUFFERS;
  selectedScheduleOwner?: MeetingTeamMember;
  selectedSchedule: any[] = [];
  memberSchedules: Record<string, any[]> = {};
  admin?: MeetingTeamMember;

  constructor(
    private locationService: Location,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private store: Store,
    private toastr$: ToastrService,
    private meeting$: MeetingService,
    private router: Router,
    private route$: ActivatedRoute,
    private toastr: ToastrService,
    private scheduleService: ScheduleService,
    private notifier: NotifierService
  ) {
    this.route$.queryParams.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: (param) => {
        if (param['id']) {
          this.type = param['id'];
          this.loaded = false;
        } else this.type = '';
      },
    });

    this.store
      .select(selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((user) => {
        if (user) {
          this.admin = {
            name:
              user?.userProfile.FirstName + ' ' + user?.userProfile.LastName,
            email: user?.Email!,
            id: user?.Id!,
            selected: true,
            photoURL: user?.userProfile.ProfilePictureUrl || '',
            avatarText: '',
          };
          this.userId = user.Id;
          this.selectedScheduleOwner = this.admin;
        }
      });
  }

  ngOnInit(): void {
    this.generateTimeSlots();
    this.groupForm = this.fb.group({
      name: ['', Validators.required],
      meeting_type: ['Free'],
      description: ['', Validators.required],
      duration: ['', Validators.required],
      invitees: [''],
      schedule: ['', Validators.required],
      avoidConflict: [true, Validators.required],
      maxBooking: [],
      buffer: [0, Validators.required],
      location: ['Online', Validators.required],
    });

    this.notificationForm = this.fb.group({
      confirmation: ['Default', Validators.required],
      description: [''],
      url: [''],
      push: [false],
    });

    this.scheduleForm = this.fb.group({
      scheduleName: ['Work', Validators.required],
      day: ['', Validators.required],
      timezone: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      isAvailable: [true, Validators.required],
    });

    this.scheduleEmergencyForm = this.fb.group({
      scheduleName: ['Emergency', Validators.required],
      day: ['', Validators.required],
      timezone: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      isAvailable: [false, Validators.required],
    });

    this.getSchedules();
    if (this.type) this.setData();
  }

  updateFormValueWithObject(field: string, value: any) {
    if (value?.id) {
      this.groupForm.get(field)?.setValue(value.id);
    }
  }

  setData() {
    this.meeting$
      .getExternalMeetingbyId(this.type)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (data) => {
          this.loaded = true;
          let external = data.Data.ExternalMeeting;

          if (data) {
            this.groupForm.get('name')?.setValue(external.MeetingName);
            this.groupForm.get('description')?.setValue(external.Description);
            this.groupForm.get('duration')?.setValue(external.MeetingDuration);
            this.groupForm
              .get('invitees')
              ?.setValue(external.MaxInvitePerMeeting);
            this.groupForm
              .get('schedule')
              ?.setValue(
                external.PersonalSchedule.ScheduleName == 'Work'
                  ? 'Work'
                  : 'Emergency'
              );
            this.fc['avoidConflict'].patchValue(!!external.AvoidConflicts);
            this.fc['buffer'].patchValue(external.MeetingBuffer || 0);
            this.fc['maxBooking'].patchValue(
              external.MaxNoOfBookingsPerSlot || 0
            );
            this.location = external.ExternalMeetingQuestion?.AskLocation!;
            this.islocation =
              external.ExternalMeetingQuestion?.LocationRequired!;

            this.guests = external.ExternalMeetingQuestion?.AddGuests!;

            this.fromDate = new Date(external.CanBookStartDate!);
            this.toDate = new Date(external.CanBookEndDate!);
          }
          // this.meetingForm.get('name')?.setValue(data)
        },
      });
  }

  getSchedules() {
    this.store.select(ScheduleActions.selectAllSchedules).subscribe({
      next: (el) => {
        if (el.length > 0) {
          this.workingSchedule = [];
          this.emergencySchedule = [];
          this.schedules = [];
          this.memberSchedules[this.userId] = el;
          this.selectedSchedule = el;
          el.map((data: any) => {
            if (data.ScheduleName == 'Work') {
              this.workingSchedule.push(data);
            }
            if (data.ScheduleName == 'Emergency') {
              this.emergencySchedule.push(data);
            }
          });

          if (this.workingSchedule?.length > 0) {
            this.schedules.push({ id: 'Work', value: 'Working Schedule' });
          } else {
            this.schedules.push({
              id: 'Work',
              value: 'Working Schedule-- no working schedule created',
              disabled: true,
            });
          }

          if (this.emergencySchedule?.length > 0) {
            this.schedules.push({
              id: 'Emergency',
              value: 'Emergency Schedule',
            });
          } else {
            this.schedules.push({
              id: 'Emergency',
              value: 'Emergency Schedule-- no working schedule created',
              disabled: true,
            });
          }
        }
      },
    });
  }

  openTeam() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '30%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop';
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = { userlist: this.otherLists };

    this.dialog
      .open(AddTeamMembersComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        if (el) {
          this.otherLists = el;
          this.OriginalotherLists = el;
        }
      });
  }

  del(id: number) {
    this.otherLists.splice(id, 1);
  }

  goBack() {
    this.locationService.back();
  }

  checkDate() {
    let check = moment(this.fromDate).isAfter(this.toDate);
    if (check) {
      this.timeError = 'End Date cannot be before Start Date';
    } else {
      this.timeError = '';
    }
  }

  next() {
    if (this.step == 1 && (this.groupForm.invalid || this.timeError)) {
      this.toastr$.warning('Please fill all fields correctly', 'Form Error');
    } else this.step++;
  }

  onSubmit() {
    let external: ExternalMeetingQuestions = {
      AskFullName: this.isname,
      FullNameRequired: this.name,
      AskEmail: this.isemail,
      EmailRequired: this.email,
      AskLocation: this.islocation,
      LocationRequired: this.location,
      AddGuests: this.guests,
      AdditionalInfo: this.isaddition,
      AdditionalInfoRequired: this.addition,
      CustomQuestionDtos: this.customFormValue || [],
    };

    let other = this.OriginalotherLists.filter(
      (el: any) => el.id != this.groupForm.get('host')?.value.id
    );

    let from = moment(this.fromDate + 'Z').toDate();
    let to = moment(this.toDate + 'Z').toDate();
    if (moment(from).isBefore()) {
      from = moment().add(5, 'm').toDate();
    }
    if (moment(to).isBefore(moment(from))) {
      to = moment(from).add(30, 'm').toDate();
    }
    let payload: IExternalMeeting = {
      MeetingName: this.groupForm.get('name')?.value,
      Location: this.groupForm.get('location')?.value,
      Description: this.groupForm.get('description')?.value,
      PersonalSchedule: this.groupForm.get('schedule')?.value,
      CanBookStartDate: from,
      CanBookEndDate: to,
      ExternalMeetingType: 'Group',
      ExternalMeetingTypePlan: this.groupForm.get('meeting_type')?.value,
      MeetingDuration: this.groupForm.get('duration')?.value,
      EmailComfirmation: this.email_confirmation,
      EmailRemindersBefore: this.email_reminders,
      EmailFollowUpAfter: this.email_follow,
      CancellationPolicy: this.cancellation,
      ComfirmationPageOptions: this.notificationForm.get('confirmation')?.value,
      SiteUrl: this.notificationForm.get('url')?.value,
      PushMeetingToWebsite: this.notificationForm.get('push')?.value,
      ExternalMeetingQuestionSetting: external,
      UserId: this.userId,
      InternalNote: this.notificationForm.get('description')?.value,
      MeetingStartDateRange: from,
      MeetingEndDateRange: to,
      MeetingOwnerId: this.userId,
      OtherMeetingHostsIds: other.map((a: any) => a.id),
      TeamMembersIds: this.otherLists.map((a: any) => a.id),
      MakeMeetingPrivate: this.private,
      MaxInvitePerMeeting: this.max_guest,
      MeetingBuffer: this.groupForm.get('buffer')?.value,
      AvoidConflicts: this.groupForm.get('avoidConflict')?.value,
      MaxNoOfBookingsPerSlot: this.groupForm.get('maxBooking')?.value,
    };

    this.saveLoading = true;
    this.error = false;

    if (this.type) {
      this.updateMeeting(payload);
      return;
    }

    this.meeting$
      .addExternalMeeting(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.saveLoading = false;
          if (res['ResponseCode'] == '200') {
            this.toastr$.success(res['ResponseMessage'], 'Success');
            this.successful(res['Data']);
          } else {
            this.toastr$.error(res['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          this.saveLoading = false;
          this.toastr$.error(
            err.error.message['ResponseMessage'] || err.message,
            'Error'
          );
        },
      });
  }

  updateMeeting(payload: IExternalMeeting) {
    this.meeting$
      .updateExternalMeeting(payload, this.type)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.saveLoading = false;
          if (res['ResponseCode'] == '200') {
            this.toastr$.success(res['ResponseMessage'], 'Success');
            this.router.navigateByUrl('/suite/pkg/calendar/external-meeting');
          } else {
            this.toastr$.error(res['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          this.saveLoading = false;
          this.toastr$.error(
            err.error['ResponseMessage'] || err.error,
            'Error'
          );
        },
      });
  }

  successful(res: any) {
    console.log(res);

    let dialogConfig = new MatDialogConfig();
    dialogConfig.maxWidth = '100%';
    dialogConfig.width = '40%';
    dialogConfig.backdropClass = 'back-drop';
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = {
      link: res.BookingLink,
      type: 'External',
      operation: this.type ? 'Updated' : 'Created',
    };

    this.dialog
      .open(SuccessfulMeetingCreationComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        this.router.navigateByUrl('/suite/pkg/calendar/external-meeting');
      });
  }

  setDateValue(date: any) {
    this.fromDate = date?.startDate;
    this.toDate = date?.endDate;
  }

  generateTimeSlots() {
    this.timeSlots = [];
    const currentTime = new Date();
    const startHour = currentTime.getHours();
    const startMinute = currentTime.getMinutes();
    const currentHour = startHour + Math.ceil(startMinute / 15) * 0.25;

    // Generate time slots for the next 24 hours
    for (let i = currentHour; i < currentHour + 24; i += 0.25) {
      let hour24 = Math.floor(i) % 24;
      let hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24; // Convert to 12-hour format
      const minute = (i % 1) * 60;
      const formattedHour = hour12.toString().padStart(2, '0');
      const formattedMinute = minute.toString().padStart(2, '0');
      const period = hour24 >= 12 ? ' pm' : ' am';
      this.timeSlots.push({
        value: `${formattedHour}:${formattedMinute}${period}`,
      });
    }
  }

  createSchedule() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '50em';
    dialogConfig.maxWidth = '100%';
    dialogConfig.panelClass = 'custom-popup-child';

    this.dialog
      .open(SchedulerSettingComponent, {
        ...dialogConfig,
        data: { isScheduleModal: true },
      })
      .afterClosed()
      .subscribe({
        next: (res) => {
          this.store.dispatch(
            ScheduleActions.fetchSchedules({ compId: this.userId })
          );
          this.getSchedules();
        },
      });
  }

  reset(formType: string) {
    if (formType == 'work') {
      this.scheduleForm.reset();
      this.scheduleForm.patchValue({
        scheduleName: 'Work',
        isAvailable: true,
      });
      return;
    }

    this.scheduleEmergencyForm.reset();
    this.scheduleEmergencyForm.patchValue({
      scheduleName: 'Emergency',
      isAvailable: true,
    });
  }

  save(formType: string) {
    if (!this.scheduleForm?.value?.timezone && formType == 'work') {
      this.toastr.info('Please select a TIMEZONE');
      return;
    }
    if (!this.scheduleForm?.invalid && formType == 'work') {
      this.toastr.info('Some fields are missing');
      return;
    }
    if (
      !this.scheduleEmergencyForm?.value?.timezone &&
      formType == 'scheduleEmergencyForm'
    ) {
      this.toastr.info('Please select a TIMEZONE');
      return;
    }
    const el =
      this.scheduleForm.valid && formType == 'work'
        ? this.scheduleForm.value
        : this.scheduleEmergencyForm.valid &&
          formType == 'scheduleEmergencyForm'
        ? this.scheduleEmergencyForm.value
        : undefined;

    let payload: sheduleModal = {
      Day: el.day,
      ScheduleName: el.scheduleName,
      Available: el.isAvailable,
      StartTime: this.getDateTime(el.startDate, new Date()),
      EndTime: this.getDateTime(el.endDate, new Date()),
      TimeZone: el.timezone,
      UserId: this.userId,
    };

    this.saveLoading = true;
    this.scheduleService.addSchedule([payload]).subscribe({
      next: () => {
        this.reset(formType);
        this.toastr.success('Schedule Created Successfully');
      },
      error: (err: HttpErrorResponse) => {
        const errorMessage =
          err?.error?.ResponseMessage ||
          'An error occurred. Kindly try again later';
        this.toastr.error(errorMessage, 'Oops!');
      },
    });
  }

  updateWorkScheduleFormValue(field: string, value: string | number | boolean) {
    console.log(value);

    this.scheduleForm.get(field)?.setValue(value);
  }

  getDateTime(time: any, date: any) {
    const formattedDate = moment(date).format('YYYY-MM-DD');
    const dateTimeValue = `${formattedDate}T${moment(time, 'hh:mmA').format(
      'HH:mm'
    )}`;
    return new Date(dateTimeValue + 'Z');
  }

  public get fc() {
    return this.groupForm.controls;
  }

  public get members() {
    return [...this.otherLists, ...(this.admin ? [this.admin] : [])];
  }

  getMemberSchedule(member: MeetingTeamMember) {
    this.selectedScheduleOwner = member;
    // if (this.memberSchedules[member.id]) {
    //   this.selectedSchedule = this.memberSchedules[member.id];
    //   return;
    // }
    this.notifier.loading.next(true);
    return this.scheduleService.getSchedules(member.id).subscribe({
      next: (schedules) => {
        this.notifier.loading.next(false);
        this.memberSchedules[member.id] = schedules;
        this.selectedSchedule = this.memberSchedules[member.id];
      },
    });
  }
}
