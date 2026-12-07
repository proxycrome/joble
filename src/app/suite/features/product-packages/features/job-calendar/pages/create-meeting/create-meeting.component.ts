import { ITeamMember } from './../../../../../shared/models/project/meeting.model';
import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import {
  BehaviorSubject,
  combineLatest,
  debounceTime,
  map,
  Observable,
  Subject,
  takeUntil,
} from 'rxjs';
import {
  finalize,
  startWith,
  switchMap,
  tap,
  withLatestFrom,
} from 'rxjs/operators';
import { environment } from 'src/environments/environments';
import { SuccessfulMeetingCreationComponent } from '../../components/modal/successful-meeting-creation/successful-meeting-creation.component';
import { HttpErrorResponse } from '@angular/common/http';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';

interface MeetingTeamMember extends ITeamMember {
  id: string;
  email: string;
  name: string;
  photoURL: string;
  avatarText: string;
}

@Component({
  selector: 'app-create-meeting',
  templateUrl: './create-meeting.component.html',
  styleUrls: ['./create-meeting.component.scss'],
})
export class CreateMeetingComponent implements OnInit, OnDestroy {
  private userId!: string;
  private userEmail!: string;
  private unsubscribe$: Subject<void> = new Subject();

  private searchTeamMembers$$ = new BehaviorSubject<string>('');

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;

  readonly meetingFrequencies$ = this.meetingService.getMeetingFrequency();
  readonly meetingNotificatonTimes$ =
    this.meetingService.getMeetingNotificatonTime();
  startDate: Date = moment().toDate();
  readonly endDate: Date = moment().add(30, 'm').toDate();

  tenants$!: Observable<any>;
  private userTeamMembers: MeetingTeamMember[] = [];
  externalTeamMembers: any = [];

  private userTenantTeamMembers$ = this.meetingService.getTeamMembers().pipe(
    startWith([]),
    map((data) => data.filter((rec) => rec.Id != this.userId)),
    map((data) =>
      data.map(
        (user) =>
        ({
          ...user,
          id: user.Id,
          email: user.Email,
          name: `${user.FirstName} ${user.LastName}`,
          photoURL: user.ProfilePictureUrl,
          avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
            0,
            1
          )}`,
        } as MeetingTeamMember)
      )
    ),
    tap((list) => (this.userTeamMembers = [...list]))
  );

  teamMembers$ = combineLatest([
    this.userTenantTeamMembers$,
    this.searchTeamMembers$$.asObservable(),
  ]).pipe(
    startWith([]),
    debounceTime(200),
    map(([members, searchTerm]) => {
      return members.filter(
        ({ LastName, Email, FirstName }) =>
          FirstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          LastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          Email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
  );
  externalTeamMembersId: string[] = [];
  selectedTeamMembers: MeetingTeamMember[] = [];
  selectedTeamMembersId: string[] = [];
  notificationChannels: string[] = [];
  pageTitle = 'Event';
  subtitle = `Create an meeting in your scedule like a meeting or interview. Event
  is automatically saved in your schedule`;
  private selectedTeamMemberIds$$ = new BehaviorSubject<any[]>([]);
  selectedTeamMembers$ = this.selectedTeamMemberIds$$.asObservable().pipe(
    withLatestFrom(this.teamMembers$),
    map(([membersId, members]) => {
      const res = members.filter((member) => membersId.includes(member.id));
       console.log('members', members);
      return res;
    }),
    map((members) =>
      members.map(({ email, id, avatarText, photoURL, name }) => ({
        id,
        email,
        photoURL,
        name,
        avatarText,
      }))
    )
  );

  loc: string = 'Online';
  // loc = new FormControl('', Validators.required);

  form = this.formBuilder.group({
    name: ['', [Validators.required]],
    startDate: [this.startDate, [Validators.required]],
    startTime: [
      this.startDate,
      [Validators.required, this.startEndDateValidator],
    ],
    endTime: [this.endDate, [Validators.required, this.startEndDateValidator]],
    location: ['', [Validators.required]],
    meetingFrequency: ['OneOff', [Validators.required]],
    meetingNotificatonTime: [30 as number | string, [Validators.required]],
    isPrivate: [true, [Validators.required]],
  });

  readonly durationType = ['Day', 'Week', 'Month', 'Year'];
  readonly durationDays = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  readonly repeatEndTypeNever = 'Never';
  readonly repeatEndTypeOn = 'On';
  readonly repeatEndTypeAfter = 'After';
  private readonly today = moment().toISOString();
  customMeetingFreqencyForm = this.formBuilder.group({
    repeatDuration: [1, [Validators.min(1)]],
    repeatDurationType: [this.durationType[0]],
    repeatDays: [[] as string[]],
    repeatEndType: [this.repeatEndTypeNever],
    repeatEndOn: [{ value: this.today, disabled: true }],
    repeatAfter: [{ value: 1, disabled: true }],
  });

  readonly notificationType = [
    {
      type: 'minutes',
      value: 1,
    },
    {
      type: 'hours',
      value: 60,
    },
    {
      type: 'days',
      value: 1440,
    },
    {
      type: 'months',
      value: 43200,
    },
  ];

  customMeetingNotifacationForm = this.formBuilder.group({
    duration: [1, [Validators.min(1)]],
    type: ['Minutes'],
    value: [1],
  });

  customMeetingFrequency!: string | null;
  customNotifyMe!: string | null;
  processing = false;
  maxDate = new Date()
  countryList: any = [];
  countryListFilter: any = [];

  constructor(
    private location: Location,
    private meetingService: MeetingService,
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private router: Router,
    private store: Store,
    private actions$: Actions,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private authService: AuthService,
  ) {
    this.initTenantUsers();
    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );
    this.authService.getCountryList().subscribe({
      next: res => {
        this.countryList = res
        this.countryListFilter = res
      }
    })
  }
  get meetingDuration() {
    const startTime = this.form.get('startTime')?.value;
    const endTime = this.form.get('endTime')?.value;

    if (startTime && endTime) {
      const diff = moment(endTime).diff(moment(startTime));

      // if difference is less than 2 second -> 2000ms
      if (diff < 2000) return null;
      return diff;
    }
    return null;
  }

  get repeatDays(): string[] {
    return this.customMeetingFreqencyForm.get('repeatDays')?.value || [];
  }
  setRepeatEndType(repeatEndType: string) {
    this.customMeetingFreqencyForm?.patchValue({ repeatEndType });
  }

  ngOnInit(): void {
    this.pageTitle = this.route.snapshot.data?.['title'] || 'Meeting';
    this.subtitle = this.route.snapshot.data?.['subtitle'] || 'Meeting';

    this.customMeetingFreqencyForm
      .get('repeatEndType')
      ?.valueChanges.pipe(takeUntil(this.unsubscribe$), debounceTime(200))
      .subscribe((repeatEndType) => {
        const repeatEndOnCtrl =
          this.customMeetingFreqencyForm.get('repeatEndOn');
        const repeatAfterCtrl =
          this.customMeetingFreqencyForm.get('repeatAfter');
        if (repeatEndType) {
          if (repeatEndType === this.repeatEndTypeNever) {
            repeatAfterCtrl?.disable();
            repeatEndOnCtrl?.disable();
          }

          if (repeatEndType === this.repeatEndTypeOn) {
            repeatAfterCtrl?.disable();
            repeatEndOnCtrl?.enable();
          }

          if (repeatEndType === this.repeatEndTypeAfter) {
            repeatAfterCtrl?.enable();
            repeatEndOnCtrl?.disable();
          }

          repeatAfterCtrl?.updateValueAndValidity();
          repeatEndOnCtrl?.updateValueAndValidity();
        }
      });
  }

  selectMembers(){
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '35em';
    dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child'
    dialogConfig.data = {userlist: this.selectedTeamMembers, type: 'external', external: this.externalTeamMembers}

    this.dialog.open(AddTeamMembersComponent, dialogConfig)
      .afterClosed().subscribe((el: any) => {
        if (el) {
          this.selectedTeamMembers = el.internal
          this.externalTeamMembers = el.external
        }
      })
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  goBack() {
    this.location.back();
  }

  updateFormValue(field: string, value: string | number | boolean) {
    this.form.get(field)?.setValue(value);
  }

  updateNotificationMean(channel: string) {
    if (this.notificationChannels.includes(channel)) {
      this.notificationChannels = this.notificationChannels.filter(
        (rec) => rec != channel
      );
    } else {
      this.notificationChannels.push(channel);
    }
  }

  updateCustomMeetingDay(repeatDay: string) {
    const days = this.repeatDays;

    if (days && days.includes(repeatDay)) {
      const result = days.filter((rec) => rec != repeatDay);
      this.customMeetingFreqencyForm.patchValue({ repeatDays: result });
    } else {
      days.push(repeatDay);
      this.customMeetingFreqencyForm.patchValue({ repeatDays: days });
    }
  }

  updateMeetingFreqFormValue(meetingFrequency: string) {
    this.updateFormValue('meetingFrequency', meetingFrequency);
    this.customMeetingFrequency = null;
  }

  updateMeetingNotificationFormValue(time: number) {
    this.updateFormValue('meetingNotificatonTime', time);
    this.customNotifyMe = null;
  }

  submitCustomMeetingForm() {
    this.customMeetingFrequency = `Custom - ${this.customMeetingFreqencyForm.value.repeatDuration} ${this.customMeetingFreqencyForm.value.repeatDurationType}`;
    this.updateFormValue('meetingFrequency', this.customMeetingFrequency);
  }

  submitCustomNotificationForm() {
    const { type, duration } = this.customMeetingNotifacationForm.value;
    this.customNotifyMe = `Custom - ${duration} ${type}`;
    if (type && duration) {
      const value =
        duration *
        (this.notificationType.find((rec) => rec.type == type?.toLowerCase())
          ?.value || 1);
      this.customMeetingNotifacationForm.patchValue({ value });
    }

    this.updateFormValue('meetingNotificatonTime', this.customNotifyMe);
  }

  onSearchTeamMembers(searchTerm: string) {
    this.searchTeamMembers$$.next(searchTerm);
  }

  addExternalTeamMember(externalTeamMemberInput: HTMLInputElement) {
    const email = externalTeamMemberInput.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/g.test(email)) {
      this.toastr.info('Kindly enter a valid Email');

      return;
    }

    if (email === this.userEmail) {
      this.toastr.info("You can't invite yourself");

      return;
    }

    if (this.externalTeamMembersId.includes(email)) {
      this.toastr.info('Email already added');

      return;
    }

    if (this.userTeamMembers.map((rec) => rec.Email).includes(email)) {
      const member = this.userTeamMembers.find((rec) => rec.Email == email);
      if (member) {
         console.log(member);
        this.selectTeamMember(member);
      }
    }

    this.externalTeamMembersId.push(email);
    externalTeamMemberInput.value = '';
  }

  removeExternalTeamMember(email: string) {
    if (this.externalTeamMembersId.includes(email)) {
      this.externalTeamMembersId = this.externalTeamMembersId.filter(
        (rec) => rec != email
      );
      this.toastr.success('Email removed');
    }
  }

  selectTeamMember(member: MeetingTeamMember, event?: Event) {
    if (event) {
      event.stopImmediatePropagation();
    }
    if (this.selectedTeamMembersId.includes(member.id)) {
      this.selectedTeamMembers = this.selectedTeamMembers.filter(
        (rec) => rec.id != member.Id
      );
    } else {
      this.selectedTeamMembers.push(member);
    }
    this.selectedTeamMembersId = this.selectedTeamMembers.map((rec) => rec.id);
    this.selectedTeamMemberIds$$.next(this.selectedTeamMembersId);
  }

  submitForm() {
    const {
      name,
      startDate,
      startTime,
      endTime,
      meetingFrequency,
      meetingNotificatonTime,
      isPrivate,
    } = this.form.value;

    if (!this.meetingDuration) {
      this.toastr.info(
        'Kindly ensure that the meeting End Date is after the Start Date'
      );
      return;
    }

    if (!name) {
      this.toastr.info('Kindly ensure that the Meeting Name is provided');
      return;
    }

    if (!this.loc) {
      this.toastr.info('Kindly ensure that the Meeting Location is provided');
      return;
    }

    if (!this.notificationChannels.length) {
      this.toastr.info(
        'Kindly ensure that the Notify Guest channel is selected.'
      );
      return;
    }

    if (this.form.errors) {
      console.log(this.form.errors);

      this.toastr.info('Kindly fill all the form fields');
      return;
    }


    const meetingStartDate = `${moment(startDate + ' Z').toISOString()?.split('T')[0]
      }T${moment(startTime + 'Z').toISOString()?.split('T')[1]}`;
    const meetingEndDate = `${moment(startDate + ' Z').toISOString()?.split('T')[0]}T${moment(endTime + 'Z').toISOString()?.split('T')[1]
      }`;


    if (moment(meetingStartDate).isBefore()) {
      this.toastr.info('Kindly ensure that the Start Time is ahead of current time');
      return;
    }

    const notificationTime = this.customNotifyMe
      ? this.customMeetingNotifacationForm.value.value
      : meetingNotificatonTime;

    let payload = {
      Name: name,
      StartDate: meetingStartDate,
      EndTime: meetingEndDate,
      MeetingId: '',
      EndDate: meetingEndDate,
      Location: this.loc,
      MeetLength: 0,
      MeetingDuration: this.meetingDuration?.toString(),
      MakeSchdulePrivate: isPrivate,
      NotifyMeVia:
        this.notificationChannels.length === 1
          ? this.notificationChannels[0]
          : 'Both',
      ScheduleType: this.route.snapshot.data?.['scheduleType'] || 'Meeting',
      Frequency: meetingFrequency || ('OneOff' as unknown),
      InvitedUsers: this.selectedTeamMembers.map((a: any) => a.Id),
      NotifyMeInMinutes: notificationTime,
      UserId: this.userId,
      CustomFrequency: undefined as any,
      ExternalTeamMemberEmails: this.externalTeamMembers,
    };

    // CustomFrequency: null as unknown,

    if (this.customMeetingFrequency) {
      const {
        repeatDays,
        repeatDuration,
        repeatDurationType,
        repeatEndOn,
        repeatEndType,
        repeatAfter,
      } = this.customMeetingFreqencyForm.value;
      const CustomFrequency = {
        RepeatEvery: repeatDurationType,
        RepeatCount: repeatDuration,
        RepeatOn: repeatDays?.join(','),
        EndStatus: repeatEndType || 'Never',
        EndsOn: repeatEndType === this.repeatEndTypeOn ? repeatEndOn : null,
        EndsAfter:
          repeatEndType === this.repeatEndTypeAfter ? repeatAfter : null,
      };

      payload = {
        ...payload,
        Frequency: null,
        CustomFrequency,
      };
    }

    this.processing = true;

    this.meetingService
      .addMeeting(payload)
      .subscribe({
        next: (res) => {
          this.processing = false;
          this.dialog
            .open(SuccessfulMeetingCreationComponent, {
              data: {
                link: res.MeetingLink,
              },
              panelClass: 'successful-meeting-creation-modal',
            }).afterClosed().subscribe({
              next: res => {
              this.router.navigate(['/suite/pkg/calendar']);
              }
            });
        },
        error: (err: HttpErrorResponse) => {
          console.log({err});

          const errorMessage =
            err?.error?.ResponseMessage ||
            'An error occurred. Kindly try again later';
          this.toastr.error(errorMessage, 'Oops!');
        },
      });
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
        this.userEmail = comp.user.Email;
      });
  }

  private startEndDateValidator(
    control: AbstractControl
  ): ValidationErrors | null {
    if (
      control &&
      control.value &&
      control.parent &&
      control.parent?.get('startTime')?.value &&
      control.parent?.get('endTime')?.value
    ) {
      const startTimeControl = control.parent?.get('startTime');
      const endTimeControl = control.parent?.get('endTime');
      if (endTimeControl && startTimeControl) {
        const startTime = moment(startTimeControl.value).toDate().getTime();
        const endTime = moment(endTimeControl.value).toDate().getTime();
        return startTime < endTime ? null : { durationInvalid: true };
      }
      return null;
    }
    return null;
  }

  setTimeDate(value: any) {
    this.startDate = new Date(value.value)
  }
}
