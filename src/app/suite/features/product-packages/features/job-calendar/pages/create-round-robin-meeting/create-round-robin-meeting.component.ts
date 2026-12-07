import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectCurrentUser, selectCurrentUserCompany } from '@store/auth.store';
import {
  Subject,
  combineLatest,
  map,
  of,
  switchMap,
  take,
  takeUntil,
} from 'rxjs';
import { environment } from 'src/environments/environments';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ScheduleService } from 'src/app/suite/features/shared/services/schedule.service';
import { ToastrService } from 'ngx-toastr';
import {
  ExternalMeetingQuestions,
  IExternalMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { SuccessfulMeetingCreationComponent } from '../../components/modal/successful-meeting-creation/successful-meeting-creation.component';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import * as moment from 'moment';
import * as ScheduleActions from '@store/schedule.store';
import { selectAllTeamMembers } from '@store/team-member.store';
import { SchedulerSettingComponent } from 'src/app/suite/features/shared/components/scheduler-setting/scheduler-setting.component';
import { MEETING_BUFFERS } from 'src/app/suite/features/shared/constants/meeting.constant';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  photoURL: string;
  avatarText: string;
}

interface Dates {
  day: Date;
  dayArray: { selected: boolean; time: Date }[];
}
@Component({
  selector: 'app-create-round-robin-meeting',
  templateUrl: './create-round-robin-meeting.component.html',
  styleUrls: ['./create-round-robin-meeting.component.scss'],
})
export class CreateRoundRobinMeetingComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  fromDate: Date = new Date();
  toDate: Date = moment(new Date()).add(1, 'day').toDate();
  step: number = 1;
  userId: any;

  notificationForm!: FormGroup;
  meetingForm!: FormGroup;
  userLists: any = [];

  teamMembers: MeetingTeamMember[] = [];
  admin!: MeetingTeamMember;
  otherLists: MeetingTeamMember[] = [];
  OriginalotherLists: MeetingTeamMember[] = [];

  //Step two variables
  schedule_type: string = 'Work';
  availability: boolean = false;
  public: boolean = false;
  dateList: any = [];
  date_today = new Date();
  weekArray: any = [
    { day: 'Sunday', display: 'Sun', time: [] },
    { day: 'Monday', display: 'Mon', time: [] },
    { day: 'Tuesday', display: 'Tue', time: [] },
    { day: 'Wednesday', display: 'Wed', time: [] },
    { day: 'Thursday', display: 'Thu', time: [] },
    { day: 'Friday', display: 'Fri', time: [] },
    { day: 'Saturday', display: 'Sat', time: [] },
  ];
  meet_types = [
    { id: 'Free', value: 'Free' },
    { id: 'Paid', value: 'Paid' },
  ];
  // schedule$ = this.store.select(selectCurrentUserCompany).pipe(
  //   takeUntil(this.unsubscribe$), take(1),
  //   switchMap((comp) => {
  //     if (comp?.user.Id) {
  //       this.userId = comp.user.Id;
  //       return combineLatest([
  //         this.scheduleService.getSchedules(comp.user.Id),
  //       ]);
  //     }
  //     return of([]);
  //   }),
  //   map((data) => { return data[0] }
  //   )
  // );
  scheduleList: any = [];

  //Step three variables
  name: boolean = true;
  isname: boolean = true;
  email: boolean = true;
  isemail: boolean = true;
  location: boolean = true;
  islocation: boolean = true;
  addition: boolean = false;
  isaddition: boolean = false;
  guests: boolean = true;
  customFormValue: any;
  isCustomForm: boolean = false;
  isCustom: boolean = false;

  //Step four variables
  email_confirmation: boolean = true;
  email_reminders: boolean = true;
  email_follow: boolean = true;
  cancellation: boolean = true;

  saveLoading: boolean = false;
  error: boolean = false;
  colors: any = [];
  workList: any;
  emergencyList: any;
  weekArrayFilter: any;
  workingSchedule: any = [];
  emergencySchedule: any = [];
  timeError: string = '';
  type: any;
  loaded: boolean = true;
  users: any = [];
  confirmation_minutes: string = '30 minutes';
  reminder_minutes: string = '30 minutes';
  follow_up_minutes: string = '30 minutes';
  cancel_minutes: string = '24 hour';
  buffers = MEETING_BUFFERS;
  selectedScheduleOwner?: MeetingTeamMember;
  selectedSchedule: any[] = [];
  memberSchedules: Record<string, any[]> = {};

  constructor(
    private locationService: Location,
    private fb: FormBuilder,
    private store: Store,
    private dialog: MatDialog,
    private toastr$: ToastrService,
    private meeting$: MeetingService,
    private router: Router,
    private scheduleService: ScheduleService,
    private route$: ActivatedRoute,
    private readonly notifier: NotifierService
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
        this.userId = user?.Id;

        let type: MeetingTeamMember = {
          name: user?.userProfile.FirstName + ' ' + user?.userProfile.LastName,
          email: user?.Email!,
          id: user?.Id!,
          selected: true,
          photoURL: user?.userProfile.ProfilePictureUrl || '',
          avatarText: '',
        };
        this.selectedScheduleOwner = type;
        this.admin = type;
        this.userLists.push(type);
      });

    this.store
      .select(selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((users) => {
        this.users = users;
      });
  }

  ngOnInit(): void {
    this.meetingForm = this.fb.group({
      name: ['', Validators.required],
      meeting_type: ['Free'],
      description: [''],
      duration: ['', Validators.required],
      host: ['', Validators.required],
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

    if (this.userLists.length) {
      this.meetingForm.get('host')?.setValue(this.userLists[0]);
    }
    this.getSchedules();
    if (this.type) this.setData();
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
            this.userLists = [];
            this.meetingForm.get('name')?.setValue(external.MeetingName);
            this.meetingForm.get('description')?.setValue(external.Description);
            this.meetingForm.get('location')?.setValue(external.Location);
            this.meetingForm
              .get('duration')
              ?.setValue(external.MeetingDuration);
            this.fc['avoidConflict'].patchValue(!!external.AvoidConflicts);
            this.fc['buffer'].patchValue(external.MeetingBuffer || 0);
            this.fc['maxBooking'].patchValue(
              external.MaxNoOfBookingsPerSlot || 0
            );

            this.schedule_type =
              external.PersonalSchedule.ScheduleName == 'Work'
                ? 'Work'
                : 'Emergency';
            this.location = external.ExternalMeetingQuestion?.AskLocation!;
            this.islocation =
              external.ExternalMeetingQuestion?.LocationRequired!;

            this.guests = external.ExternalMeetingQuestion?.AddGuests!;

            this.users.map((user: any) => {
              if (external.OtherMeetingHostsIds?.includes(user.Id)) {
                this.userLists.push({
                  id: user.Id,
                  email: user.Email,
                  name: `${user.FirstName} ${user.LastName}`,
                  selected: true,
                  photoURL: user.ProfilePictureUrl,
                  avatarText: `${user.FirstName.slice(
                    0,
                    1
                  )}${user.LastName.slice(0, 1)}`,
                });

                this.otherLists.push({
                  id: user.Id,
                  email: user.Email,
                  name: `${user.FirstName} ${user.LastName}`,
                  selected: true,
                  photoURL: user.ProfilePictureUrl,
                  avatarText: `${user.FirstName.slice(
                    0,
                    1
                  )}${user.LastName.slice(0, 1)}`,
                });
              }
            });

            this.colors = getRandomColor(this.otherLists.length);

            let host = this.users.find(
              (user: any) => user.Id == external.MeetingOwnerId
            );
            this.meetingForm.get('host')?.setValue(host);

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
          this.memberSchedules[this.userId] = el;
          this.scheduleList = el;
          this.calculateWeek();
          this.selectedSchedule = el;

          this.workingSchedule = [];
          this.emergencySchedule = [];
          el.map((data: any) => {
            if (data.ScheduleName == 'Work') {
              this.workingSchedule.push(data);
            } else {
              this.emergencySchedule.push(data);
            }
          });
        }
      },
    });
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
          // this.dataList = el
          this.userLists = [];
          this.userLists.push(this.admin, ...el);
          this.otherLists = el;
          this.OriginalotherLists = el;

          this.colors = getRandomColor(el.length);
        }
      });
  }

  del(id: number) {
    this.otherLists.splice(id, 1);
  }

  goBack() {
    this.locationService.back();
  }

  next() {
    if (this.step == 1 && this.meetingForm.invalid) {
      this.meetingForm.markAllAsTouched();
      console.log(this.meetingForm.errors);
      this.toastr$.warning('Please fill all fields correctly', 'Form Error');
    } else this.step++;
  }

  checkDate() {
    let check = moment(this.fromDate).isAfter(this.toDate);
    if (check) {
      this.timeError = 'End Date cannot be before Start Date';
    } else {
      this.timeError = '';
    }
  }

  calculateWeek() {
    if (this.scheduleList.length) {
      let work = this.scheduleList.filter((e: any) => e.ScheduleName == 'Work');
      let emergency = this.scheduleList.filter(
        (e: any) => e.ScheduleName == 'Emergency'
      );
      this.weekArrayFilter = this.weekArray;
      this.weekArrayFilter.filter((day: any) => {
        day.time = this.getTimeArray();
      });
      let instance = JSON.stringify(this.weekArrayFilter);
      work.length
        ? (this.workList = this.setDayHours(work))
        : (this.workList = JSON.parse(instance));
      emergency.length
        ? (this.emergencyList = this.setDayHours(emergency))
        : (this.emergencyList = JSON.parse(instance));

      this.weekArray = this.workList;
    }
  }

  setDayHours(work: any) {
    let array: any = [];
    if (work.length) {
      for (let i = 0; i < work.length; i++) {
        this.weekArrayFilter.filter((day: any) => {
          if (day.day == work[i].Day) {
            day.time = this.getTimeArray();
            let ta = this.convBreakDown(work[i]);
            if (ta.length) {
              day.time.find((t: any) => {
                if (ta.includes(t.t)) t.s = true;
              });
            }
          }
          array.push();
        });
      }
    }

    return this.weekArrayFilter;
  }

  convBreakDown(meta: any) {
    let a: any = [];
    if (meta) {
      let start = new Date(meta.StartTime).getHours();
      let end = new Date(meta.EndTime).getHours();
      while (end >= start) {
        a.push(start);
        start++;
      }
    }
    return a;
  }

  getTimeArray() {
    let a: any = [];
    for (let i = 0; i < 24; i++) {
      a.push({ t: i, s: false });
    }
    return a;
  }

  changeCal() {
    if (this.schedule_type == 'Work') {
      this.weekArray = this.workList;
    } else this.weekArray = this.emergencyList;
  }

  getDayHours(date: Date) {
    let currentTimeStamp = date.getTime(); // get current timestamp
    let firstTime = currentTimeStamp - (currentTimeStamp % 86400000); // get the first hour of the day
    let time: any = [];
    var days = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    let totalMilliSecsInHour = 3600000; // milliseconds in one hour
    for (let i = 0; i < 24; i++) {
      let start: number;
      let end: number;
      let dday: number;

      let isthere: any;

      isthere = this.scheduleList.find((el: any) => {
        let s = new Date(el.StartTime);
        let e = new Date(el.EndTime);

        start = s.getHours();
        end = e.getHours();
        dday = date.getHours();

        if (el.Day == days[date.getDay()] && dday > start && dday < end) {
          return el;
        }
      });

      if (isthere) {
        time.push({
          selected: true,
          type: isthere.ScheduleName,
          time: firstTime,
        });
      } else {
        time.push({ selected: false, type: '', time: firstTime });
      }
      isthere = null;

      firstTime += totalMilliSecsInHour; // after getting the date increment the timestamp
    }
    return time;
  }

  searchUser(search: string) {
    this.otherLists = this.OriginalotherLists;
    if (search) {
      this.otherLists = this.otherLists.filter(
        (el: any) =>
          el.name.toLowerCase().includes(search.toLowerCase()) ||
          el.email.toLowerCase().includes(search.toLowerCase())
      );
      return;
    }
  }

  nthNumber(number: any) {
    let num = new Date(number).getDate();
    return num > 0
      ? ['th', 'st', 'nd', 'rd'][
          (num > 3 && num < 21) || num % 10 > 3 ? 0 : num % 10
        ]
      : '';
  }

  gotoschedule() {
    this.router.navigateByUrl('/suite/pkg/calendar/schedule');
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

    let other = this.userLists.filter(
      (el: any) => el.id != this.meetingForm.get('host')?.value.id
    );

    let from = moment(this.fromDate + 'Z').toDate();
    let to = moment(this.toDate + 'Z').toDate();

    let payload: IExternalMeeting = {
      MeetingName: this.meetingForm.get('name')?.value,
      Location: this.meetingForm.get('location')?.value,
      Description: this.meetingForm.get('description')?.value,
      PersonalSchedule: this.schedule_type,
      CanBookStartDate: from,
      CanBookEndDate: to,
      ExternalMeetingType: 'RoundRobin',
      MeetingDuration: this.meetingForm.get('duration')?.value,
      ExternalMeetingTypePlan: this.meetingForm.get('meeting_type')?.value,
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
      MeetingOwnerId: this.meetingForm.get('host')?.value.id,
      OtherMeetingHostsIds: other.map((a: any) => a.id),
      CanBeChosenBasedOnAvailability: this.availability,
      TeamMembersIds: this.otherLists.map((a: any) => a.id),
      MakeMeetingPrivate: !this.public,
      MeetingBuffer: this.meetingForm.get('buffer')?.value,
      AvoidConflicts: this.meetingForm.get('avoidConflict')?.value,
      MaxNoOfBookingsPerSlot: this.meetingForm.get('maxBooking')?.value,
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
            // this.router.navigateByUrl('/suite/pkg/calender/external-meeting')
            this.successful(res['Data']);
          } else {
            this.toastr$.error(res['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          this.saveLoading = false;
          this.toastr$.error(
            err.error.message['ResponseMessage'] || err.error,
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

  payload = {
    Id: '56a24d99-db16-41d5-bada-5af9f95e8750',
    MeetingName: 'Production Test',
    Location: 'Online',
    Description: 'None',
    CanBookStartDate: '2024-06-17T18:07:57Z',
    CanBookEndDate: '2024-06-18T18:07:57Z',
    CreatedBy: '7ac5a2f9-992c-461f-a2b6-03c8de33c958',
    ExternalMeetingTypePlan: 'Free',
    ExternalMeetingType: 'OneOnOne',
    Price: null,
    Currency: null,
    EmailComfirmation: true,
    EmailRemindersBefore: true,
    EmailFollowUpAfter: true,
    CancellationPolicy: true,
    ComfirmationPageOptions: 'Default',
    SiteUrl: '',
    PushMeetingToWebsite: false,
    InternalNote: null,
    MeetingDuration: 30,
    BookingLink:
      'https://zarttech.joble.jobpro.app/booking/56a24d99-db16-41d5-bada-5af9f95e8750',
    MeetingLink: 'https://rtc.jobpro.app/5d6-eqnc-lp7',
    MeetingId: '5d6-eqnc-lp7',
    Guests: null,
    PersonalScheduleId: '71aba007-c284-4994-4dc3-08dc8ef04477',
    ExternalMeetingQuestionId: '72f77d08-2475-4424-bcbc-a73442032711',
    MeetingFrequency: 'OneOff',
    MeetingStartDateRange: '2024-06-17T18:07:57Z',
    MeetingEndDateRange: '2024-06-18T18:07:57Z',
    MeetingOwnerId: '7ac5a2f9-992c-461f-a2b6-03c8de33c958',
    OtherMeetingHostsIds: null,
    CanBeChosenBasedOnAvailability: true,
    MaxInvitePerMeeting: null,
    MakeMeetingPrivate: false,
    IsVisible: false,
    IsLocked: false,
    IsCancelled: false,
    PersonalSchedule: {
      Id: '71aba007-c284-4994-4dc3-08dc8ef04477',
      ScheduleName: 'Work',
      Date: '2024-06-17T17:09:37.1586519',
      Day: 'Monday',
      Available: true,
      ScheduleIsPublic: false,
      TeamMatesCanSee: false,
      AvailableForMeetingsEmergencyHours: false,
      AvailableForTasksEmergencyHours: false,
      AvailableForSprintsEmergencyHours: false,
      StartTime: '2024-06-17T19:00:00',
      EndTime: '2024-06-17T20:00:00',
      TimeZone: 'Australian Central Daylight Savings Time (GMT +10:30)',
      TimeBreakDown: null,
      SelectedTimeSlots: null,
      UserId: '7ac5a2f9-992c-461f-a2b6-03c8de33c958',
      User: null,
      CreatedAt: '2024-06-17T17:09:37.1586561',
      UpdatedAt: '2024-06-17T17:09:37.1586562',
      IsDeleted: false,
    },
    ExternalMeetingQuestion: {
      Id: '72f77d08-2475-4424-bcbc-a73442032711',
      AskFullName: true,
      FullNameRequired: true,
      AskEmail: true,
      EmailRequired: true,
      AskLocation: true,
      LocationRequired: true,
      AddGuests: true,
      AdditionalInfo: false,
      AdditionalInfoRequired: false,
      CustomQuestion: null,
      CustomQuestionRequired: false,
    },
    CustomQuestion: [
      {
        Id: '54c1d783-5804-47e6-a5ca-104c69e03c2f',
        QuestionType: 4,
        Question: 'Test',
        Options: null,
        ExternalMeetingId: '56a24d99-db16-41d5-bada-5af9f95e8750',
      },
    ],
    ExternalMeetingTimeBreakDowns: [],
    CreatedAt: '2024-06-17T17:40:35.5857267+00:00',
    UpdatedAt: '2024-06-17T17:40:35.5857281+00:00',
    IsDeleted: false,
  };
  successful(res: any) {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.maxWidth = '100%';
    dialogConfig.width = '30%';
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

  public get fc() {
    return this.meetingForm.controls;
  }

  public get members() {
    return [...this.otherLists, this.admin];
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
