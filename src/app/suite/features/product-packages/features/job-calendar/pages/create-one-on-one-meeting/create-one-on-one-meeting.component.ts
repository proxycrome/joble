import { Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from 'src/environments/environments';
import {
  BookedExternalMeeting,
  CustomQuestion,
  ExternalMeetingQuestions,
  IExternalMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { Observable, Subject, map, startWith, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { SuccessfulMeetingCreationComponent } from '../../components/modal/successful-meeting-creation/successful-meeting-creation.component';
import * as moment from 'moment';
import * as ScheduleActions from '@store/schedule.store';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { SchedulerSettingComponent } from 'src/app/suite/features/shared/components/scheduler-setting/scheduler-setting.component';
import { FormBuilderTypes } from 'src/app/suite/features/shared/models/form';
import { CustomSchedulerComponent } from 'src/app/suite/features/shared/components/custom-scheduler/custom-scheduler.component';
import { PersonalScheduleDTO } from 'src/app/suite/features/shared/models/meeting';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';

enum ScheduleFilters {
  Work = 'Work',
  Emergency = 'Emergency',
  Custom = 'Custom',
}

@Component({
  selector: 'app-create-one-on-one-meeting',
  templateUrl: './create-one-on-one-meeting.component.html',
  styleUrls: ['./create-one-on-one-meeting.component.scss'],
})
export class CreateOneOnOneMeetingComponent implements OnInit {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  meetingName = '';
  duration = '';
  meetingLocation = '';
  description = '';
  schedule = '';
  fromDate: Date = new Date();
  toDate: Date = moment(new Date()).add(1, 'day').toDate();

  requireMeetingName = Validators.required;
  meetingForm!: FormGroup;
  notificationForm!: FormGroup;

  userId: any;
  step: number = 1;

  selected: string = '';

  isCustomForm: boolean = false;
  isCustom: boolean = false;
  name: boolean = true;
  isname: boolean = true;
  email: boolean = true;
  isemail: boolean = true;

  location: boolean = true;
  islocation: boolean = true;
  addition: boolean = false;
  isaddition: boolean = false;
  guests: boolean = true;
  max_guest: number = 3;
  confirmation_minutes: string = '30 minutes';
  reminder_minutes: string = '30 minutes';
  follow_up_minutes: string = '30 minutes';
  cancel_minutes: string = '24 hour';

  email_confirmation: boolean = true;
  email_reminders: boolean = true;
  email_follow: boolean = true;
  cancellation: boolean = true;

  saveLoading: boolean = false;
  error: boolean = false;

  workingSchedule: any = [];
  emergencySchedule: any = [];
  timeError: string = '';
  type: string = '';
  loaded: boolean = true;
  countryList: any = [];
  countryListFilter: any = [];
  schedules: any = [];
  customFormValue: any[] = [];
  minDate = moment().startOf('days').toDate();
  maxDate: Date;
  // maxDate = moment().add(3, 'months').endOf('days').toDate();
  customSchedules: PersonalScheduleDTO[] = [];
  allSchedules: { [x: string]: any[] } = {
    [ScheduleFilters.Custom]: [],
    [ScheduleFilters.Emergency]: [],
    [ScheduleFilters.Work]: [],
  };
  external?: IExternalMeeting;
  buffers = [
    { value: 0, name: `0 min` },
    { value: 10, name: '10 mins' },
    { value: 15, name: '15 mins' },
    { value: 30, name: '30 mins' },
    { value: 60, name: '1 hr' },
  ];

  constructor(
    private locationService: Location,
    private fb: FormBuilder,
    private store: Store,
    private meeting$: MeetingService,
    private toastr$: ToastrService,
    private router: Router,
    private dialog: MatDialog,
    private route$: ActivatedRoute,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.authService.getCountryList().subscribe({
      next: (res) => {
        this.countryList = res;
        this.countryListFilter = res;
      },
    });

    this.route$.queryParams.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: (param) => {
        if (param['id']) {
          this.type = param['id'];
          this.loaded = false;
        } else this.type = '';
      },
    });

    this.store
      .select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
    this.maxDate = this.getMaxDate();
  }

  ngOnInit(): void {
    this.meetingForm = this.fb.group({
      name: ['', Validators.required],
      duration: ['', Validators.required],
      location: ['Online', Validators.required],
      description: [''],
      schedule: [ScheduleFilters.Work, Validators.required],
      avoidConflict: [true, Validators.required],
      maxBooking: [],
      buffer: [0, Validators.required],
    });

    this.notificationForm = this.fb.group({
      confirmation: ['Default', Validators.required],
      url: [''],
      push: [false],
    });

    this.getSchedules();
    if (this.type) this.setData();
  }

  filteredOptions!: Observable<any[]>;

  private _filter(value: string): string[] {
    console.log(value);
    const filterValue = value.toLowerCase();
    return this.countryList.filter((option: any) =>
      option.Name.toLowerCase().includes(filterValue)
    );
  }

  updateFormValueWithObject(field: string, value: any) {
    if (value?.key) {
      this.meetingForm.get(field)?.setValue(value.key);
    }
  }

  setData() {
    this.meeting$
      .getExternalMeetingbyId(this.type)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (data) => {
          this.loaded = true;
          let external: IExternalMeeting = data.Data.ExternalMeeting;
          this.external = external;

          if (data) {
            this.allSchedules[ScheduleFilters.Custom] = (
              data.Data.PersonalSchedules || []
            ).map(
              (d: PersonalScheduleDTO) =>
                ({
                  Day: d.Day,
                  Id: d.Id,
                  Available: d.Available,
                  EndTime: d.EndTime,
                  ScheduleName: d.ScheduleName,
                  StartTime: d.StartTime,
                  TimeZone: d.TimeZone,
                  UserId: d.UserId,
                  MeetingId: d.MeetingId,
                } as PersonalScheduleDTO)
            );
            this.meetingForm.get('name')?.setValue(external.MeetingName);
            this.meetingForm.get('description')?.setValue(external.Description);
            this.meetingForm
              .get('duration')
              ?.setValue(external.MeetingDuration);
            this.meetingForm.get('location')?.setValue(external.Location);
            this.meetingForm
              .get('schedule')
              ?.setValue(
                (external.PersonalSchedule?.ScheduleName || 'Work').trim()
              );
            this.fc['avoidConflict'].patchValue(!!external.AvoidConflicts);
            this.fc['buffer'].patchValue(external.MeetingBuffer || 0);
            this.fc['maxBooking'].patchValue(
              external.MaxNoOfBookingsPerSlot || 0
            );
            this.location =
              external.ExternalMeetingQuestion?.AskLocation ?? false;
            this.islocation =
              external.ExternalMeetingQuestion?.LocationRequired ?? false;

            this.guests = external.ExternalMeetingQuestion?.AddGuests ?? false;
            this.email = true;
            this.isemail = true;
            this.name = true;
            this.isname = true;
            this.isCustom =
              external.ExternalMeetingQuestion?.CustomQuestion ?? false;
            this.fromDate = new Date(external.CanBookStartDate ?? '');
            this.toDate = new Date(external.CanBookEndDate ?? '');
            this.maxDate = this.getMaxDate();
            console.log('[Max]', this.maxDate);
            this.customFormValue = this.normalizeCustomQuestions(
              external.CustomQuestion ?? []
            );
            this.isCustomForm = this.customFormValue.length > 0;
            this.isCustom = this.isCustomForm;
            this.email_confirmation = external.EmailComfirmation ?? false;
            this.email_follow = external.EmailFollowUpAfter ?? false;
            this.email_reminders = external.EmailRemindersBefore ?? false;
            this.addition =
              external.ExternalMeetingQuestion?.AdditionalInfo ?? false;
            this.isaddition =
              external.ExternalMeetingQuestion?.AdditionalInfoRequired ?? false;
            this.cancellation = external.CancellationPolicy ?? false;

            this.notificationForm.patchValue({
              url: external.SiteUrl,
              confirmation:
                external.SiteUrl || external.PushMeetingToWebsite
                  ? 'ExternalWebsite'
                  : 'Default',
              push: external.PushMeetingToWebsite,
            });
            console.log(external);
            this.cdr.detectChanges();
          }
        },
      });
  }

  getSchedules() {
    this.store.select(ScheduleActions.selectAllSchedules).subscribe({
      next: (el) => {
        // if (el.length > 0) {
        this.workingSchedule = [];
        this.emergencySchedule = [];
        this.schedules = [];

        el.map((data: any) => {
          if (data.ScheduleName == ScheduleFilters.Work) {
            this.workingSchedule.push(data);
            this.allSchedules[ScheduleFilters.Work].push(data);
          }
          if (data.ScheduleName == ScheduleFilters.Emergency) {
            this.emergencySchedule.push(data);
            this.allSchedules[ScheduleFilters.Emergency].push(data);
          }
        });

        if (this.allSchedules[ScheduleFilters.Work].length > 0) {
          this.schedules.push({
            key: ScheduleFilters.Work,
            value: 'Working Schedule',
          });
        } else {
          this.schedules.push({
            key: ScheduleFilters.Work,
            value: 'Working Schedule: no working schedule created',
            // disabled: true,
          });
        }

        if (this.allSchedules[ScheduleFilters.Emergency].length > 0) {
          this.schedules.push({
            key: ScheduleFilters.Emergency,
            value: 'Emergency Schedule',
          });
        } else {
          this.schedules.push({
            key: ScheduleFilters.Emergency,
            value: 'Emergency Schedule: no emergency schedule created',
            // disabled: true,
          });
        }

        this.schedules.push({
          key: ScheduleFilters.Custom,
          value: 'Custom Schedule',
        });
        // }
      },
    });
  }

  goBack() {
    this.locationService.back();
  }

  next() {
    // const bookingWindow = moment(this.toDate).diff(this.fromDate, 'months');
    const scheduleType = this.meetingForm.get('schedule')?.value;
    const schedules = this.allSchedules[scheduleType];

    if (this.step == 1 && schedules.length === 0) {
      this.toastr$.warning('The selected schedule is empty', 'No Schedules');
      return;
    }
    if (
      this.step == 1 &&
      (this.meetingForm.invalid ||
        this.timeError ||
        !this.fromDate ||
        !this.toDate)
    ) {
      this.toastr$.warning('Please fill all fields correctly', 'Form Error');
      // if (bookingWindow > 3) {
      //   this.toastr$.warning(
      //     'Booking window must be between 3 months window',
      //     'Form Error'
      //   );
      // } else {
      //   this.toastr$.warning('Please fill all fields correctly', 'Form Error');
      // }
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

  onSubmit() {
    if (this.meetingForm.invalid) {
      this.toastr$.warning('Please fill all required forms', 'Warning');
      return;
    }

    let from = moment(this.fromDate + 'Z').toDate();
    let to = moment(this.toDate + 'Z').toDate();
    if (moment(from).isBefore()) {
      from = moment().add(5, 'm').toDate();
    }
    if (moment(to).isBefore(moment(from))) {
      to = moment(from).add(30, 'm').toDate();
    }
    const customQuestions = this.customFormValue || [];
    let external: ExternalMeetingQuestions = {
      AskFullName: this.isname,
      FullNameRequired: !this.isname ? false : this.name,
      AskEmail: this.isemail,
      EmailRequired: !this.isemail ? false : this.email,
      AskLocation: this.islocation,
      LocationRequired: !this.islocation ? false : this.location,
      AddGuests: this.guests,
      AdditionalInfo: this.isaddition,
      AdditionalInfoRequired: this.addition,
      CustomQuestionRequired: customQuestions.length > 0, //this.isCustom,
      CustomQuestionDtos: customQuestions,
    };

    debugger;
    const scheduleType = this.meetingForm.get('schedule')?.value;
    const PersonalScheduleDtos =
      scheduleType === ScheduleFilters.Custom
        ? this.allSchedules[ScheduleFilters.Custom]
        : [];
    let payload: IExternalMeeting = {
      MeetingName: this.meetingForm.get('name')?.value,
      Location: this.meetingForm.get('location')?.value,
      Description: this.meetingForm.get('description')?.value,
      PersonalSchedule: this.meetingForm.get('schedule')?.value,
      CanBookStartDate: from,
      CanBookEndDate: to,
      ExternalMeetingType: 'OneOnOne',
      MeetingDuration: this.meetingForm.get('duration')?.value,
      EmailComfirmation: this.email_confirmation,
      EmailRemindersBefore: this.email_reminders,
      EmailFollowUpAfter: this.email_follow,
      CancellationPolicy: this.cancellation,
      ComfirmationPageOptions: this.notificationForm.get('confirmation')?.value,
      SiteUrl: this.notificationForm.get('url')?.value,
      PushMeetingToWebsite: this.notificationForm.get('push')?.value,
      ExternalMeetingQuestionSetting: external,
      UserId: this.userId,
      MeetingStartDateRange: from,
      MeetingEndDateRange: to,
      MeetingOwnerId: this.userId,
      PersonalScheduleDtos,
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
          this.toastr$.error(httpErrorMessage(err), 'Error');
        },
      });
  }

  updateMeeting(payload: IExternalMeeting) {
    console.log({ payload });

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
          this.toastr$.error(httpErrorMessage(err), 'Error');
        },
      });
  }

  successful(res: any) {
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
    this.maxDate = this.getMaxDate();
  }

  // createSchedule(){
  //   const dialogRef = this.dialog.open(SchedulerSettingComponent, {
  //     data: { question: question, key: key },
  //     panelClass: 'confirmation-modala',
  //   })
  // }

  viewSchedules(view: 'work' | 'emergency') {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '50em';
    dialogConfig.maxWidth = '650px';
    dialogConfig.panelClass = 'custom-popup-child';

    this.dialog
      .open(SchedulerSettingComponent, {
        ...dialogConfig,
        data: { isScheduleModal: true, view },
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

  viewCustomSchedules() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '50em';
    dialogConfig.maxWidth = '650px';
    dialogConfig.panelClass = 'custom-popup-child';

    this.dialog
      .open(CustomSchedulerComponent, {
        ...dialogConfig,
        data: { schedules: this.allSchedules[ScheduleFilters.Custom] },
        disableClose: true,
      })
      .afterClosed()
      .subscribe({
        next: (response?: PersonalScheduleDTO[]) => {
          const scheduleMap = new Map<string, PersonalScheduleDTO>(
            this.allSchedules[ScheduleFilters.Custom].map((d) => [d.Day, d])
          );

          this.allSchedules[ScheduleFilters.Custom] = [];
          if (response) {
            this.allSchedules[ScheduleFilters.Custom] = response.map((d) => {
              const schedule = scheduleMap.get(d.Day) || {
                MeetingId: this.external?.MeetingId,
              };
              return { ...schedule, ...d };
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
    dialogConfig.maxWidth = '650px';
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

  storeCustom(value: any) {
    this.customFormValue = value;
  }

  normalizeCustomQuestions(questions: CustomQuestion[]) {
    questions = questions || [];

    return questions.map((question) => {
      let options = question.Options || '';
      if (options) {
        try {
          options = JSON.parse(options);
        } catch (error) {
          console.log(error);
        }
      }

      const uiOptions = options.split('[:COMMA:]').map((option, index) => ({
        label: option,
        id: index,
      }));

      return {
        Id: question.Id,
        QuestionType: question.QuestionType,
        CustomQuestion: question.Question,
        Options: question.Options,
        uiOptions,
      };
    });
  }

  get isExternalWebsite() {
    return (
      this.notificationForm.controls['confirmation'].value === 'ExternalWebsite'
    );
  }

  setAskEmail(value: boolean) {
    this.isemail = value;
  }

  setEmail(value: boolean) {
    this.email = value;
  }

  getMaxDate() {
    return moment(this.fromDate).add(3, 'months').endOf('days').toDate();
  }

  public get fc() {
    return this.meetingForm.controls;
  }
}
