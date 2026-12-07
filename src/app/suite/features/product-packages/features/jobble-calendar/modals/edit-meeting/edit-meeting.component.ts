import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, ViewChild } from '@angular/core';
import { Location } from '@angular/common';
import { Validators, FormBuilder, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subject, BehaviorSubject, Observable, startWith, map, tap, combineLatest, debounceTime, withLatestFrom, takeUntil } from 'rxjs';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { environment } from 'src/environments/environments';
import { SuccessfulMeetingCreationComponent } from '../../../job-calendar/components/modal/successful-meeting-creation/successful-meeting-creation.component';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import { ITeamMember } from 'src/app/suite/features/shared/models/project/meeting.model';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import { FormTimepickerComponent } from 'src/app/suite/features/shared/components/form-elements/form-timepicker/form-timepicker.component';
import { MatMenuTrigger } from '@angular/material/menu';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import { CustomFrequencyComponent } from '../custom-frequency/custom-frequency.component';
import { v4 as uuidv4 } from 'uuid';

interface MeetingTeamMember extends ITeamMember {
  id: string;
  email: string;
  name: string;
  photoURL: string;
  avatarText: string;
}

@Component({
  selector: 'app-edit-meeting',
  templateUrl: './edit-meeting.component.html',
  styleUrls: ['./edit-meeting.component.scss']
})
export class EditMeetingComponent {
  @ViewChild('notificatonTimeMenuTrigger') menuTrigger!: MatMenuTrigger;
  @ViewChild('frequencyMenuTrigger') frequencyTrigger!: MatMenuTrigger;
  private userId!: string;
  private userEmail!: string;
  private unsubscribe$: Subject<void> = new Subject();
  addParticipant: boolean = false;
  minDate = new Date();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  openModal: boolean = false;

  readonly meetingFrequencies$ = this.meetingService.getMeetingFrequency().pipe(
    map(data =>
      data.map(({ id: id, title: value }) => ({ id, value }))
    )
  );
  readonly meetingNotificatonTimes$ = 
    this.meetingService.getMeetingNotificatonTime().pipe(
      map(data =>
        data.map(({ value: id, title: value }) => ({ id, value }))
      )
    );
  
  readonly meetingNotificatonPrompts$ = 
    this.meetingService.getMeetingNotificatonPrompt();
  startDate: Date = moment().toDate();
  readonly endDate: Date = moment().add(30, 'm').toDate();

  tenants$!: Observable<any>;
  userTeamMembers: any = [];
  externalTeamMembers: any = [];

  efficiencyList: any = [
    {
      title: 'Team Management',
      data: 30
    },
    {
      title: 'Data Analysis',
      data: 30
    },
    {
      title: 'Active Listening',
      data: 30
    },
    {
      title: 'Foreign Language',
      data: 30
    },
    {
      title: 'Business',
      data: 30
    }
  ]
  uuid!: string;
  virtualMeetingApps = [
    { id: 'JobChat Video Conferencing (Default)', value: 'JobChat Video Conferencing (Default)' }
  ]
  meetingOwner: any;
  
  private userTenantTeamMembers$ = this.meetingService.getTeamMembers().pipe(
    startWith([]),
    // map((data) => data.filter((rec) => rec.Id != this.userId)),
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
      )
    )

  teamMembers$: Observable<any> = this.userTenantTeamMembers$.pipe(
    map(data =>
      data.map(({ email: id, name: value,  }) => ({ id, value }))
    )
  );

  externalTeamMembersId: string[] = [];
  selectedTeamMembers: any[] = [];
  notificationChannels: string[] = [];
  pageTitle = 'Event';
  subtitle = `Create an meeting in your scedule like a meeting or interview. Event
  is automatically saved in your schedule`;

  loc: string = 'Online';
  // loc = new FormControl('', Validators.required);

  form = this.formBuilder.group({
    summary: ['', [Validators.required]],
    startDate: [this.startDate, [Validators.required]],
    endDate: [this.endDate, [Validators.required]],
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

  going = '';

  
  readonly durationType = [
    { id: 'Minutes', value: 'Minutes' },
    { id: 'Hours', value: 'Hours' },
    { id: 'Days', value: 'Days' },
    { id: 'Week', value: 'Week' },
    { id: 'Months', value: 'Months' },
  ];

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
  timeSlots!: any[];
  userObject: any;
  copied!: boolean;
  selectedEvent: any;
  suggested_skills: any;
  selectedTeamMembersId!: any[];
  skill_match: any;
  meetingAgenda: any;
  tenant: any;
  suggestedDate: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private meetingService: MeetingService,
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private store: Store,
    private actions$: Actions,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private authService: AuthService,
    private dialogref: MatDialogRef<EditMeetingComponent>,
    private calendarService: CalendarDateService
  ) {
    this.selectedEvent = this.data?.meta || this.data;
    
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

    this.userTenantTeamMembers$.pipe(
      map(data =>
        data.map(({ id: id, name: value, email }) => ({ id, value, email }))
      )
    ).subscribe(
      (res) => {
        this.meetingOwner = res.find((e: any) => e.id == this.selectedEvent.MeetingOwner.Id)        
        this.userTeamMembers = res;
        this.patchFormValues()
      }
    );
  }

  get repeatDays(): string[] {
    return this.customMeetingFreqencyForm.get('repeatDays')?.value || [];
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

  setRepeatEndType(repeatEndType: string) {
    this.customMeetingFreqencyForm?.patchValue({ repeatEndType });
  }

  ngOnInit(): void {
    this.generateTimeSlots();
    this.pageTitle = this.route.snapshot.data?.['title'] || 'Meeting';
    this.subtitle = this.route.snapshot.data?.['subtitle'] || 'Meeting';
    this.genID();
  }

  patchFormValues(){
    const element = this.selectedEvent
    const startTime = moment(element?.StartDate).format("hh:mm a");
    const endTime = moment(element?.EndDate).format("hh:mm a");
    
    this.updateFormValue('endTime', endTime);
    this.updateFormValue('startTime', startTime);
    
    const members = element?.Members?.map((item: any) => ({
      id: item.Id,
      email: item.Email,
      name: `${item.FirstName} ${item.LastName}`
    })) || [];

    if(members?.length > 0) {
      members.forEach((member: any) => {
        const teamMember = this.userTeamMembers.find((e: any) => member.email == e.email)
        member.id = (teamMember) ? teamMember.id : member.id
      });
    }


    const externalMembers = element?.ExternalMembers?.map((item: any) => ({
      id: item,
      value: item,
      isExternalMember: true
    })) || [];
    this.selectedTeamMembers = [...members, ...externalMembers]
    
    this.form.patchValue({
      summary: element?.Name,
      meetingFrequency: element?.MeetingFrequency,
      startDate: element?.StartDate,
      endDate: element?.EndDate,
      meetingNotificatonTime: element?.NotifyMembersIn,
    })
    
    if(element?.HasCustomFrequency){
      const status = element?.CustomFrequency.EndStatus;

      const payload = {
        repeatDuration: element?.CustomFrequency.RepeatCount,
        repeatDurationType: element?.CustomFrequency.RepeatEvery,
        repeatDays: element?.CustomFrequency.RepeatOn.split(","),
        repeatEndType: (status == 0) ? "Never" : (status == 1) ? "On" : "After"
      }

      this.customMeetingFreqencyForm.patchValue(payload);

      if (element?.CustomFrequency.EndsOn) {
        this.customMeetingFreqencyForm.get('repeatEndOn')?.enable();
        this.customMeetingFreqencyForm.get('repeatEndOn')?.setValue(element?.CustomFrequency.EndsOn);
      }

      if (element?.CustomFrequency.EndsAfter) {
        this.customMeetingFreqencyForm.get('repeatAfter')?.enable();
        this.customMeetingFreqencyForm.get('repeatAfter')?.setValue(element?.CustomFrequency.EndsAfter);
      }

      this.customMeetingFreqencyForm.patchValue(element?.CustomFrequency)
      this.submitCustomMeetingForm();
    }

    this.meetingService.getMeetingNotificatonTime().pipe(
      takeUntil(this.unsubscribe$)
    ).subscribe(
      (data) => {
        const filteredData = data.find(e => e.value == element?.NotifyMembersIn)
        if (!filteredData) {
          this.findNotificationType(element?.NotifyMembersIn)
          this.form.patchValue({
            meetingNotificatonTime: 0,
          })
        }
      }
    )
  }

  findNotificationType(value: number) {
    // Find the most appropriate notification type
    for (let i = this.notificationType.length - 1; i >= 0; i--) {
        if (value >= this.notificationType[i].value) {
            const convertedValue = value / this.notificationType[i].value;
            this.customMeetingNotifacationForm.patchValue({
              duration: convertedValue,
              type: this.notificationType[i].type.charAt(0).toUpperCase()
              + this.notificationType[i].type.slice(1)
            });
            this.submitCustomNotificationForm();
            return;
        }
    }
    // Fallback if no match found
    this.customMeetingNotifacationForm.patchValue({
      duration: value,
      type: this.notificationType[0].type.charAt(0).toUpperCase()
      + this.notificationType[0].type.slice(1)
    });
    this.submitCustomNotificationForm();
    return;
  }

  openFrequencyModal() {
    if (!this.openModal) {
      return;
    }
    let data: any = {};
    if (this.customMeetingFrequency) {
      data.form = this.customMeetingFreqencyForm.value;
      data.customMeetingFrequency = this.customMeetingFrequency;
    }
    this.dialog
      .open(CustomFrequencyComponent, {
        data,
        panelClass: 'custom-frequency-modal',
      })
      .afterClosed()
      .subscribe({
        next: (res: any) => {
          if (res) {
            this.customMeetingFrequency = res?.customMeetingFrequency;
            this.customMeetingFreqencyForm.patchValue(res.form);

            if (res.form.repeatEndOn) {
              this.customMeetingFreqencyForm.get('repeatEndOn')?.enable();
              this.customMeetingFreqencyForm.get('repeatEndOn')?.setValue(res.form.repeatEndOn);
            }

            if (res.form.repeatAfter) {
              this.customMeetingFreqencyForm.get('repeatAfter')?.enable();
              this.customMeetingFreqencyForm.get('repeatAfter')?.setValue(res.form.repeatAfter);
            }
            
            this.updateFormValue(
              'meetingFrequency',
              res?.customMeetingFrequency
            );
            this.openModal = false;
          }
        },
      });
  }
  
  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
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

  updateFormValueWithObject(field: string, value: any) {
    if (value?.id) {
      this.form.get(field)?.setValue(value.id);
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

  // onSearchTeamMembers(searchTerm: string) {
  //   this.searchTeamMembers$$.next(searchTerm);
  // }

  selectTeamMember(member: any) {
    let tenantMembers: any;
    if (member?.length > 0) {
      this.userTenantTeamMembers$.subscribe(res => tenantMembers = res)
      const selectedMembers = tenantMembers?.filter((e: any) => member.some((i: any) => i.id === e.email))
      const externalMembers = member.filter((i: any) => i.isExternalMember)
      this.selectedTeamMembers = [...selectedMembers, ...externalMembers];
      this.selectedTeamMembersId = this.selectedTeamMembers.map(
        (rec) => rec.id
      );
    }
  }

  getDateTime(time: any, date: any){
    const formattedDate = moment(date).format('YYYY-MM-DD');
    const dateTimeValue = `${formattedDate}T${moment(time, 'hh:mmA').format('HH:mm')}`;
    return new Date(dateTimeValue + 'Z').toISOString()
  }
  submitForm() {
    const {
      summary,
      startDate,
      startTime,
      endDate,
      endTime,
      location,
      meetingFrequency,
      meetingNotificatonTime,
      isPrivate,
    } = this.form.value;
    
    const teamMembers = this.selectedTeamMembers.filter((e: any) => !e.isExternalMember)
    const externalMembers = this.selectedTeamMembers.filter((e: any) => e.isExternalMember)
    
    const meetingStartDate = this.getDateTime(startTime, startDate);
    const meetingEndDate = this.getDateTime(endTime, endDate);

    
    const meetingDuration = moment(meetingEndDate).diff(moment(meetingStartDate), 'minutes')

    
    if (!meetingDuration) {
      this.toastr.info('Kindly ensure that the meeting End Date is after the Start Date');
      return;
    }

    if (!summary) {
      this.toastr.info('Kindly ensure that the Meeting Summary is provided');
      return;
    }

    if (!location) {
      this.toastr.info('Kindly ensure that the Meeting Location is provided');
      return;
    }

    // if (!this.notificationChannels.length) {
    //   this.toastr.info(
    //     'Kindly ensure that the Notify Guest channel is selected.'
    //   );
    //   return;
    // }

    if (this.form.errors) {
      this.toastr.info('Kindly fill all the form fields');
      return;
    }

    if (moment(meetingStartDate).isBefore()) {
      this.toastr.info('Kindly ensure that the Start Time is ahead of current time');
      return;
    }

    const notificationTime = this.customNotifyMe
      ? this.customMeetingNotifacationForm.value.value
      : meetingNotificatonTime;

    let payload = {
      Id: this.selectedEvent?.Id,
      Name: summary,
      StartDate: meetingStartDate,
      EndTime: meetingEndDate,
      EndDate: meetingEndDate,
      Location: location,
      MeetLength: 0,
      MeetingId: "",
      NotifyMeVia: "Email",
      MakeSchdulePrivate: isPrivate,
      MeetingDuration: meetingDuration.toString(),
      ScheduleType: this.route.snapshot.data?.['scheduleType'] || 'Meeting',
      Frequency: meetingFrequency || ('OneOff' as unknown),
      InvitedUsers: teamMembers.map((a: any) => a.Id || a.id),
      NotifyMeInMinutes: notificationTime,
      UserId: this.userId,
      CustomFrequency: undefined as any,
      ExternalTeamMemberEmails: (externalMembers) ? Array.from(externalMembers, ((e: any) => e.value)): [],
      MeetingOwner: this.meetingOwner?.id,
      MeetingOwnerType: (this.userId == this.meetingOwner?.id) ? 1 : 0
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
      .updateMeeting(payload)
      .subscribe({
        next: (res) => {
          this.close()
          this.calendarService.newmeetingsubject.next(true);
          this.processing = false;
          this.dialog
            .open(SuccessfulMeetingCreationComponent, {
              data: {
                link: res.MeetingLink,
                operation: 'Edited'
              },
              panelClass: 'successful-meeting-creation-modal',
            }).afterClosed().subscribe({
              next: res => {
              }
            });
        },
        error: (err: HttpErrorResponse) => {
          this.processing = false;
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
        this.tenant = comp.tenant;
        this.userObject = comp;
        this.userId = comp.user.Id;
        this.userEmail = comp.user.Email;
      });
  }

  private startEndDateValidator(control: AbstractControl): ValidationErrors | null {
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

  close(){
    this.dialogref.close()
  }

  openTimePicker(val: any, ctrlKey: string) {
    
  }

  updateData(val: any, ctrlKey: string) {
    if (val.id) {
      this.updateFormValue('meetingNotificatonTime', val.id);
      this.updateMeetingNotificationFormValue(val.id)
      return;
    }
    this.menuTrigger.openMenu()
    return;
  }

  updateFrequencies(val: any) {
    if (val.id !== 'custom') {
      this.updateMeetingFreqFormValue(val.id)
      return;
    }
    this.openFrequencyModal();
    return;
  }

  updatePrompt(val: any, ctrlKey: string) {
  }

  updateFormLoc(val: any, ctrlKey: any) {
    if (ctrlKey) {
      this.loc = '';
      this.form.get("location")?.setValue('');
      return
    }
    this.form.get("location")?.setValue(this.virtualMeetingApps[0].id);
    this.loc = 'Online';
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
        let hour12 = hour24 === 0 ? 12 : (hour24 > 12 ? hour24 - 12 : hour24); // Convert to 12-hour format
        const minute = (i % 1) * 60;
        const formattedHour = hour12.toString().padStart(2, '0');
        const formattedMinute = minute.toString().padStart(2, '0');
        const period = hour24 >= 12 ? ' pm' : ' am';
        this.timeSlots.push({value: `${formattedHour}:${formattedMinute}${period}`});
    }
  }

  getStartDate(val: any){
  }

  updateOwner(member: any){
    this.meetingOwner = member;
  }

  removeTeamMember(index: any){
    this.selectedTeamMembers.splice(index, 1);
  }

  setDateValue(field: string, value: any){
    if (field === 'startDate') {
      const endDate = moment(value).add(30, 'm').toDate();
      this.updateFormValue(field, value);
      this.updateFormValue('endDate', endDate.toISOString());
      return;
    }
    this.updateFormValue(field, value);
  }

  setTimeValue(field: string, value: any){
    if (field === 'startTime') {
      const endTime = moment(value, 'hh:mm a').add(30, 'm').format('hh:mm a');
      
      this.updateFormValue(field, value);
      this.updateFormValue('endTime', endTime);
      return;
    }
    
    const start = this.getDateTime(this.form.value.startTime, this.form.value.startDate)
    const end = this.getDateTime(value, this.form.value.endDate)
    if (field === 'endTime' && moment(end).isBefore(moment(start))) {
      this.updateFormValue(field, value);
      return;
    }
    this.toastr.info('Kindly ensure that the Start Time is ahead of End Time');
    const endTime = moment(value, 'hh:mm a').add(30, 'm').format('hh:mm a');
    this.updateFormValue(field, endTime);
  }

  meeting() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '');
    let link = (this.selectedEvent?.MeetingLink).replace('/suite/pkg/join-meeting', '').replace('?meeting-name=', '/')
    
    this.calendarService.performSwitch(currentUser.entities[this.userId], link)
    // window.open(link, '_blank')
  }

  link() {
    let l = (this.selectedEvent?.MeetingLink).replace('/suite/pkg/join-meeting', '').replace('?meeting-name=', '/')
    return l
  }
  
  getInitials(text: any) {
    return `${text.FirstName.slice(0, 1)}${text.LastName.slice(0, 1)}`
  }

  copy(meta: any) {
    if (meta) {
      this.copied = true
      setTimeout(() => {
        this.copied = false
      }, 1000);
      this.toastr.info('Copied Successfully', 'Copied')
    }
  }

  getMembers(){
    return this.selectedEvent?.Members;
  }


  getEfficiency() {
    const payload = {
      meeting_summary: this.form.value.summary,
    };

    // this.processingEfficiency = true;
    this.meetingService
      .getSuggestedSkills(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const objectKeys = Object.keys(res.data);
          const skills = res.data[objectKeys[0]];
          this.suggested_skills = skills;
          this.generateMeetingAgenda(skills)          
        },
        error: (err: HttpErrorResponse) => {
          this.addParticipant = true;
          // this.processingEfficiency = false;
        },
      });
  }

  skillMatch(suggested_skills: any, meeting_agenda: any) {    
    const payload = {
      suggested_skills,
      added_participants: this.selectedTeamMembersId,
      meeting_agenda
    };

    // this.processingEfficiency = true;
    this.meetingService
      .getSkillMatch(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          // this.processingEfficiency = false;
          // this.addParticipant = true;
          this.skill_match = res;
          this.efficiencyList = Object.entries(res?.skill_distribution).map(
            ([title, data]) => ({ title, data })
          );
        },
        error: (err: HttpErrorResponse) => {
          this.addParticipant = true;
          // this.processingEfficiency = false;
        },
      });
  }

  generateMeetingAgenda(suggested_skills: any) {
    const {startTime, endTime, startDate, endDate} = this.form.value;
    
    const meetingStartDate = this.getDateTime(startTime, startDate);
    const meetingEndDate = this.getDateTime(endTime, endDate);

    const meetingDuration = moment(meetingEndDate).diff(
      moment(meetingStartDate),
      'minutes'
    );    

    const payload = {
      meeting_duration: meetingDuration,
      suggested_skills: Array.from(suggested_skills, (e: any) => e.skill),
      meeting_location: "Online",
      meeting_summary: this.form.value.summary,
      meeting_id: this.uuid
    };

    // this.processingEfficiency = true;
    this.meetingService
      .getMeetingAgenda(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const objectKeys = Object.keys(res.data)
          const agendas = res.data[objectKeys[0]];
          this.meetingAgenda = agendas;
          this.skillMatch(suggested_skills, agendas);
        },
        error: (err: HttpErrorResponse) => {
          this.addParticipant = true;
          // this.processingEfficiency = false;
        },
      });
  }

  getDuration(field: string) {
    if (!field) {
      return
    }
    const payload = {
      meeting_summary: field,
      subdomain: this.tenant.Subdomain,
    };
    this.meetingService
      .getMeetingDuration(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res: any) => {
          console.log(res);
          this.suggestedDate = res;
          const startDate: any = new Date(res?.start_date_time);
          const endDate: any = new Date(res?.end_date_time);


          this.setDateValue('startDate', startDate);
          this.setDateValue('endDate', endDate);
          const startTime = moment(new Date(startDate)).format('h:mm a');
          const endTime = moment(new Date(endDate)).format('hh:mm a');;
          
          this.updateFormValue('startTime', startTime);
          this.updateFormValue('endTime', endTime);
        },
        error: (err: HttpErrorResponse) => {
          console.log({ err });
        },
      });
  }

  genID() {
    this.uuid = uuidv4();
  }
}
