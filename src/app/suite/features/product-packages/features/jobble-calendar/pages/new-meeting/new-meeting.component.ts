import { EndDate } from './../../../../../../../../../node_modules/ngx-daterangepicker-material/daterangepicker.component.d';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { Location } from '@angular/common';
import {
  Validators,
  FormBuilder,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogConfig,
  MatDialogRef,
} from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import {
  Subject,
  BehaviorSubject,
  Observable,
  startWith,
  map,
  tap,
  combineLatest,
  debounceTime,
  withLatestFrom,
  takeUntil,
} from 'rxjs';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { environment } from 'src/environments/environments';
import { SuccessfulMeetingCreationComponent } from '../../../job-calendar/components/modal/successful-meeting-creation/successful-meeting-creation.component';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import {
  IMeeting,
  ITeamMember,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import { MatMenuTrigger } from '@angular/material/menu';
import { InputMatChipsComponent } from 'src/app/suite/features/shared/components/input-mat-chips/input-mat-chips.component';
import { v4 as uuidv4 } from 'uuid';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as aiActions from '@store/ai-avatar.store';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import { CustomFrequencyComponent } from '../../modals/custom-frequency/custom-frequency.component';
import { AddTeamMemberComponent } from '../../modals/add-team-member/add-team-member.component';
import { DateRange } from '@angular/material/datepicker';
import { TimeConverterPipe } from '../../pipes/time-converter.pipe';
import { AgendaModalComponent } from '../../../meeting-agenda/modals/agenda-modal/agenda-modal.component';
import { AgendaService } from 'src/app/suite/features/shared/services/agenda.service';
import { FileDto } from '../../../chat/model/interfaces';
import * as MeetingStore from '@store/meeting.store';
import { normalizeTime } from 'src/app/suite/features/shared/components/calendar/utils';
import { SaveAgendaComponent } from '../../../meeting-agenda/modals/save-agenda/save-agenda.component';
import { selectCurrentUser } from '@store/auth.store';
import { selectAllTeamMembers } from '@store/team-member.store';
import {
  AgendaRunnerStatus,
  SkillSuggestion,
} from 'src/app/suite/features/shared/models/meeting';
import { D } from '@angular/cdk/keycodes';

const ISO_FORMAT = 'YYYY-MM-DDTHH:mm:ss';

interface MeetingTeamMember extends ITeamMember {
  id: string;
  email: string;
  name: string;
  photoURL: string;
  avatarText: string;
  designation: string;
}

@Component({
  selector: 'app-new-meeting',
  templateUrl: './new-meeting.component.html',
  styleUrls: ['./new-meeting.component.scss'],
  providers: [TimeConverterPipe],
})
export class NewMeetingComponent {
  @Output() isGenerated = new EventEmitter<boolean>();
  @ViewChild('timeMenuTrigger') timeMenuTrigger!: MatMenuTrigger;
  @ViewChild('notificatonTimeMenuTrigger') menuTrigger!: MatMenuTrigger;
  @ViewChild('frequencyMenuTrigger') frequencyTrigger!: MatMenuTrigger;
  @ViewChild(InputMatChipsComponent) child!: InputMatChipsComponent;
  @Input() modalTitle = '';
  private userId!: string;
  private userEmail!: string;
  private unsubscribe$: Subject<void> = new Subject();
  addParticipant: boolean = false;
  minDate = new Date();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;

  isSuggestedDateAction: boolean = false;
  readonly meetingFrequencies$ = this.meetingService
    .getMeetingFrequency()
    .pipe(
      map((data) => data.map(({ id: id, title: value }) => ({ id, value })))
    );
  readonly meetingNotificatonTimes$ = this.meetingService
    .getMeetingNotificatonTime()
    .pipe(
      map((data) => data.map(({ value: id, title: value }) => ({ id, value })))
    );
  readonly meetingNotificatonPrompts$ =
    this.meetingService.getMeetingNotificatonPrompt();
  meetDuration: number = 30;
  // startDate: Date | any = normalizeTime(moment().toDate());
  // endDate: Date | any = normalizeTime(moment().add(30, 'm').toDate());
  now = moment(normalizeTime(new Date()));
  dateRange: DateRange<Date | undefined | null> = new DateRange(
    this.now.toDate(),
    this.now.add(30, 'minutes').toDate()
  );
  tenants$!: Observable<any>;
  userTeamMembers: MeetingTeamMember[] = [];
  externalTeamMembers: any = [];
  dateSelected!: any;

  efficiencyList!: any[];

  virtualMeetingApps = [
    {
      id: 'JobChat Video Conferencing (Default)',
      value: 'JobChat Video Conferencing (Default)',
    },
  ];
  locations = [
    {
      id: 'Online',
      value: 'Online',
    },
    {
      id: 'In Person',
      value: 'In Person',
    },
  ];
  meetingOwner?: MeetingTeamMember;
  RequiredValidator = Validators.required;
  MinValidator = Validators.min(1);

  private userTenantTeamMembers$ = this.store.select(selectAllTeamMembers).pipe(
    startWith([]),
    map((data) =>
      data.map(
        (user) =>
          ({
            ...user,
            id: user.Id,
            email: user.Email,
            name: `${user.FirstName} ${user.LastName}`,
            photoURL: user.ProfilePictureUrl,
            designation: user.Designation,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
              0,
              1
            )}`,
            skills: Object.values(user.Skills ?? {})
              .map((skills) => skills.map((skill) => skill.Skill))
              .flat(),
          } as MeetingTeamMember)
      )
    )
  );

  teamMembers$: Observable<any> = this.userTenantTeamMembers$.pipe(
    map((data) => data.filter((rec) => rec.Id != this.userId)),
    map((data) => data.map(({ email: id, name: value }) => ({ id, value })))
  );

  externalTeamMembersId: string[] = [];
  selectedTeamMembers: MeetingTeamMember[] = [];
  selectedTeamMembersId: string[] = [];
  notificationChannels: string[] = [];
  pageTitle = '';
  subtitle = `Create an meeting in your scedule like a meeting or interview. Event
  is automatically saved in your schedule`;

  loc: string = 'Online';
  // loc = new FormControl('', Validators.required);

  form = this.formBuilder.group({
    summary: ['', [Validators.required]],
    startDate: [this.dateRange.start, [Validators.required]],
    endDate: [this.dateRange.end, [Validators.required]],
    startTime: ['', [Validators.required]],
    endTime: ['', [Validators.required]],
    location: ['', [Validators.required]],
    meetingFrequency: ['OneOff', [Validators.required]],
    meetingNotificatonTime: [30 as number | string, [Validators.required]],
    isPrivate: [true, [Validators.required]],
  });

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
    repeatDuration: [1 as number, [Validators.min(1)]],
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

  @ViewChild('attendees', { static: false }) attendees!: ElementRef;

  customMeetingFrequency!: any;
  customNotifyMe!: any;
  processing = false;
  maxDate = new Date();
  countryList: any = [];
  countryListFilter: any = [];
  userObject: any;
  fileData: File[] = [];
  base64Files: any[] = [];
  uuid!: string;
  processingEfficiency: boolean = false;
  processingDate: boolean = false;
  processingTime: boolean = false;
  userRole!: string;
  tenant: any;
  skill_match: any;
  suggestedDate: any;
  suggested_skills!: any[];
  avatarCharacter!: AvatarCharacterModel | null;
  meetingID!: string;
  editMeetingID!: string | null;
  fileOversize: boolean = false;
  meetingAgenda: any;
  isAiSuggestedDate!: boolean;
  showAssigneeComponent: boolean = false;
  showAttendees: boolean = false;
  meeting_duration!: number | null;
  meeting_duration_string!: string | null;
  attendeesRowCount: number = 0;
  userProfile: any;
  createdAgenda: boolean = false;
  rtcMeetingID!: string;
  customData: any;
  participantSuggestedSkills: {
    auth_user_id: string;
    suggested_skills: string[];
  }[] = [];
  attachments: string[] = [];

  // @Inject(DIALOG_DATA)
  // public data: {
  //   members: { id: string }[];
  // },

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
    private calendarService: CalendarDateService,
    private timeConverterPipe: TimeConverterPipe,
    private agendaService: AgendaService
  ) {
    this.updateDateTime();
    this.initTenantUsers();

    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );

    this.userTenantTeamMembers$.subscribe((res) => {
      this.meetingOwner = res.find((e: any) => e.id == this.userId);
      this.userRole = this.meetingOwner?.RoleName ?? '';
      this.userTeamMembers = res;

      // if (this.meetingOwner) {
      //   this.selectedTeamMembers = this.selectedTeamMembers.filter(
      //     (d) => d.id !== this.meetingOwner?.id
      //   );
      //   this.selectedTeamMembers.push(this.meetingOwner);
      //   this.selectedTeamMembersId = this.selectedTeamMembers.map((d) => d.id);
      // }
    });
    this.store
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });

    this.editMeetingID = this.route.snapshot.paramMap.get('id');
    if (this.editMeetingID) {
      this.getMeetingById(this.editMeetingID);
      this.getSuggestedSkills();
    }
    this.setMeetingDuration();
  }

  genID() {
    this.uuid = uuidv4();
  }

  updateDateTime() {
    this.calendarService.dataSubject$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data: any) => {
        console.log(data);
        this.customData = data;
        if (data?.startDate) {
          const date = new Date(data.startDate);
          const endDate: any = moment(date)
            .add(data.duration || 30, 'm')
            .toDate();
          this.dateRange = new DateRange(date, endDate);
          this.setDateValue('startDate', date);
          this.setDateValue('startTime', date);
          this.setDateValue('endDate', endDate);
          this.setDateValue('endTime', endDate);
        }
      });
  }

  goBack() {
    this.location.back();
  }

  wordCount(text: any) {
    // Trim the text and split it into words by spaces or other delimiters
    const words = text.trim().split(/\s+/);
    return words.filter((word: string) => word.length > 0).length; // Remove empty strings
  }

  getEfficiency() {
    if (this.wordCount(this.form.value.summary) < 5) {
      return;
    }
    const payload = {
      // "meeting_owner": this.meetingOwner?.id,
      meeting_summary: this.form.value.summary,
    };

    this.processingEfficiency = true;
    this.meetingService
      .getSuggestedSkills(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          // const objectKeys = Object.keys(res.data);
          const skills = Object.values(res.data)[0];
          this.suggested_skills = skills;
          this.calendarService.skillssubject.next(skills);
          this.generateMeetingAgenda(skills);
        },
        error: (err: HttpErrorResponse) => {
          this.processingEfficiency = false;
        },
      });
  }

  generateMeetingAgenda(suggested_skills: any) {
    const payload = {
      meeting_duration: this.meeting_duration || 30,
      suggested_skills: Array.from(suggested_skills, (e: any) => e.skill),
      meeting_location: 'Online',
      meeting_summary: this.form.value.summary,
      meeting_id: this.uuid,
    };

    this.processingEfficiency = true;
    this.meetingService
      .getMeetingAgenda(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.processingEfficiency = false;
          const objectKeys = Object.keys(res.data);
          const agendas = res.data[objectKeys[0]];
          this.calendarService.agendasubject.next(agendas);
          this.meetingAgenda = agendas;
          this.skillMatch();
        },
        error: (err: HttpErrorResponse) => {
          this.processingEfficiency = false;
        },
      });
  }

  getSuggestedDateDuration() {
    const field = this.form.value.summary;
    if (!field) {
      return;
    }
    const payload = {
      meeting_summary: field,
      subdomain: this.tenant.Subdomain,
      member_ids: [...this.selectedTeamMembersId, this.userId],
    };
    this.processingDate = true;
    this.meetingService
      .getMeetingDuration(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res: any) => {
          this.suggestedDate = res.data.time_segments;
          this.processingDate = false;
          this.timeMenuTrigger.openMenu();
          this.isAiSuggestedDate = true;
        },
        error: (err: HttpErrorResponse) => {
          this.processingDate = false;
          console.log({ err });
        },
      });
  }

  setSelectedDate() {
    const startDate = new Date(this.dateSelected.date_time);
    const endDate = moment(this.dateSelected.date_time)
      .add(this.dateSelected.duration, 'm')
      .toDate();
    this.dateRange = new DateRange(startDate, endDate);
    this.setDateValue('startDate', startDate);
    this.setDateValue('startTime', startDate);
    this.setDateValue('endDate', endDate);
    this.setDateValue('endTime', endDate);
    this.meeting_duration = this.dateSelected.duration;
    this.meeting_duration_string = this.timeConverterPipe.transform(
      this.dateSelected.duration + ' minutes'
    );
  }

  get repeatDays(): string[] {
    return this.customMeetingFreqencyForm.get('repeatDays')?.value || [];
  }

  meetingDuration() {
    const startTime = this.form.get('startDate')?.value;
    const endTime = this.form.get('endDate')?.value;

    if (startTime && endTime) {
      const meetingDuration = moment(endTime).diff(
        moment(startTime),
        'minutes'
      );
      return meetingDuration;
    }
    return null;
  }

  ngOnInit(): void {
    this.pageTitle = this.route.snapshot.data?.['title'] || this.modalTitle;
    this.genID();
  }

  ngAfterViewInit(): void {
    this.calculateItemsPerRow();
    window.addEventListener('resize', () => this.calculateItemsPerRow());
  }

  ngOnDestroy(): void {
    this.agendaService.temporary_id.next('');
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  getMeetingById(id: string) {
    this.meetingService
      .getMeetingById(id)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res) => {
        this.attachments = res.AttachmentUrls ?? [];
        this.patchFormValues(res);
        this.getEfficiency();
      });
  }

  patchFormValues(element: any) {
    this.updateFormValue('endTime', element?.EndDate);
    this.updateFormValue('startTime', element?.StartDate);
    // this.endDate = element?.EndDate;
    // this.startDate = element?.StartDate;
    this.dateRange = new DateRange(
      new Date(element?.StartDate),
      new Date(element?.EndDate)
    );

    const members =
      element?.Members?.map((item: any) => ({
        id: item.Id,
        email: item.Email,
        name: `${item.FirstName} ${item.LastName}`,
      })) || [];

    if (members?.length > 0) {
      members.forEach((member: any) => {
        const teamMember = this.userTeamMembers.find(
          (d) => member.email === d.Email
        );
        member.id = teamMember ? teamMember.id : member.id;
      });
    }

    this.meetingID = element.Id;

    const externalMembers =
      element?.ExternalMembers?.map((item: any) => ({
        id: item,
        value: item,
        isExternalMember: true,
      })) || [];
    this.selectedTeamMembers = [...members, ...externalMembers];
    this.selectedTeamMembersId = this.selectedTeamMembers.map((rec) => rec.id);

    this.form.patchValue({
      summary: element?.Name,
      meetingFrequency: element?.Frequency,
      startDate: element?.StartDate,
      endDate: element?.EndDate,
      meetingNotificatonTime: element?.NotifyMembersIn,
      location: element?.Location,
      isPrivate: element?.MakeSchdulePrivate,
    });
    this.setMeetingDuration();

    this.loc =
      element.Location.toLowerCase() === 'online'
        ? element?.Location
        : 'In Person';
    // this.updateFormLoc({ id: element?.Location });

    if (element?.HasCustomFrequency) {
      const status = element?.CustomFrequency.EndStatus;

      const payload = {
        repeatDuration: element?.CustomFrequency.RepeatCount,
        repeatDurationType: element?.CustomFrequency.RepeatEvery,
        repeatDays: element?.CustomFrequency.RepeatOn.split(','),
        repeatEndType: status == 0 ? 'Never' : status == 1 ? 'On' : 'After',
      };

      this.customMeetingFreqencyForm.patchValue(payload);

      if (element?.CustomFrequency.EndsOn) {
        this.customMeetingFreqencyForm.get('repeatEndOn')?.enable();
        this.customMeetingFreqencyForm
          .get('repeatEndOn')
          ?.setValue(element?.CustomFrequency.EndsOn);
      }

      if (element?.CustomFrequency.EndsAfter) {
        this.customMeetingFreqencyForm.get('repeatAfter')?.enable();
        this.customMeetingFreqencyForm
          .get('repeatAfter')
          ?.setValue(element?.CustomFrequency.EndsAfter);
      }

      this.customMeetingFreqencyForm.patchValue(element?.CustomFrequency);
      this.submitCustomMeetingForm();
    }

    this.meetingService
      .getMeetingNotificatonTime()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
        const filteredData = data.find(
          (e) => e.value == element?.NotifyMembersIn
        );
        if (!filteredData) {
          this.findNotificationType(element?.NotifyMembersIn);
          this.form.patchValue({
            meetingNotificatonTime: 0,
          });
        }
      });
  }

  findNotificationType(value: number) {
    // Find the most appropriate notification type
    for (let i = this.notificationType.length - 1; i >= 0; i--) {
      if (value >= this.notificationType[i].value) {
        const convertedValue = value / this.notificationType[i].value;
        this.customMeetingNotifacationForm.patchValue({
          duration: convertedValue,
          type:
            this.notificationType[i].type.charAt(0).toUpperCase() +
            this.notificationType[i].type.slice(1),
        });
        this.submitCustomNotificationForm();
        return;
      }
    }
    // Fallback if no match found
    this.customMeetingNotifacationForm.patchValue({
      duration: value,
      type:
        this.notificationType[0].type.charAt(0).toUpperCase() +
        this.notificationType[0].type.slice(1),
    });
    this.submitCustomNotificationForm();
    return;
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
    this.customMeetingFrequency = undefined;
  }

  updateMeetingNotificationFormValue(time: number) {
    this.updateFormValue('meetingNotificatonTime', time);
    this.customNotifyMe = undefined;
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
      this.userTenantTeamMembers$.subscribe((res) => (tenantMembers = res));
      const selectedMembers = tenantMembers?.filter((e: any) =>
        member.some((i: any) => i.id === e.email)
      );
      const externalMembers = member.filter((i: any) => i.isExternalMember);
      this.selectedTeamMembers = [...selectedMembers, ...externalMembers];
      this.selectedTeamMembersId = this.selectedTeamMembers.map(
        (rec) => rec.id
      );
    }
  }

  getDateTime(time: any, date: any) {
    try {
      const formattedDate = moment(date).format('YYYY-MM-DD');
      const dateTimeValue = `${formattedDate}T${moment(time, 'hh:mmA').format(
        'HH:mm'
      )}`;
      return new Date(dateTimeValue + 'Z').toISOString();
    } catch (error) {
      return;
    }
  }

  async submitForm() {
    const {
      summary,
      startDate,
      endDate,
      location,
      meetingFrequency,
      meetingNotificatonTime,
      isPrivate,
    } = this.form.value;

    this.form.markAllAsTouched();

    const teamMembers = this.selectedTeamMembers.filter(
      (e: any) => !e.isExternalMember
    );
    const externalMembers = this.selectedTeamMembers.filter(
      (e: any) => e.isExternalMember
    );

    const meetingDuration = this.meeting_duration;

    if (!meetingDuration) {
      this.toastr.info(
        'Kindly ensure that the meeting End Date is after the Start Date'
      );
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

    // if (moment(startTime).isBefore()) {
    //   this.toastr.info(
    //     'Kindly ensure that the Start Time is ahead of current time'
    //   );
    //   return;
    // }

    const notificationTime = this.customNotifyMe
      ? this.customMeetingNotifacationForm.value.value
      : meetingNotificatonTime;

    const StartDate = moment(startDate).format(ISO_FORMAT);
    const EndDate = moment(endDate).format(ISO_FORMAT);
    this.processing = true;
    await this.convertToBase64();
    let payload: any = {
      Name: summary,
      StartDate,
      EndTime: EndDate,
      EndDate,
      Location: location,
      MeetLength: 0,
      MeetingId: '',
      NotifyMeVia: 'Email',
      MakeSchdulePrivate: isPrivate,
      MeetingDuration: meetingDuration.toString(),
      ScheduleType: this.route.snapshot.data?.['scheduleType'] || 'Meeting',
      Frequency: meetingFrequency || ('OneOff' as unknown),
      InvitedUsers: teamMembers.map((a: any) => a.id),
      Attachment: '',
      NotifyMeInMinutes: notificationTime,
      UserId: this.userId,
      AttachmentBase64: this.base64Files,
      CustomFrequency: undefined as any,
      ExternalTeamMemberEmails: externalMembers
        ? Array.from(externalMembers, (e: any) => e.value)
        : [],
      AssignedMeetingOwner: this.meetingOwner?.id,
      MeetingOwnerType: this.userId == this.meetingOwner?.id ? 1 : 0,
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

    if (this.pageTitle == 'Edit') {
      payload.Id = this.meetingID;
      this.editMeeting(payload);
      return;
    }
    this.meetingService.addMeeting(payload).subscribe({
      next: (res) => {
        this.meetingID = res.Id;
        this.rtcMeetingID = res.MeetingId;
        this.processing = false;
        this.updateMeetingAgenda();
        this.saveMeetingSkills();
        this.submitMeetingSuggestedSkills();
        this.store.dispatch(
          MeetingStore.addMeeting({
            meeting: { ...res, SubsequentMeetingDates: [] },
          })
        );
        this.calendarService.newmeetingsubject.next(res);

        if (this.customData) {
          this.isGenerated.emit(true);
        }
        this.dialog
          .open(SuccessfulMeetingCreationComponent, {
            data: {
              link: res.MeetingLink,
              operation: 'Created',
            },
            panelClass: 'successful-meeting-creation-modal',
          })
          .afterOpened()
          .subscribe({
            next: (res) => {},
          });
      },
      error: (err: HttpErrorResponse) => {
        console.log({ err });
        this.processing = false;
        const errorMessage =
          err?.error?.ResponseMessage ||
          'An error occurred. Kindly try again later';
        this.toastr.error(errorMessage, 'Oops!');
      },
    });
  }

  editMeeting(payload: any) {
    this.saveMeetingSkills();
    this.meetingService.updateMeeting(payload).subscribe({
      next: (res) => {
        this.submitMeetingSuggestedSkills();
        this.calendarService.newmeetingsubject.next(true);
        this.processing = false;
        this.dialog
          .open(SuccessfulMeetingCreationComponent, {
            data: {
              link: res.MeetingLink,
              operation: 'Edited',
            },
            panelClass: 'successful-meeting-creation-modal',
          })
          .afterClosed()
          .subscribe({
            next: (res) => {},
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

  updateMeetingAgenda() {
    const state = this.agendaService.agendaRunnerState.value;
    if (state.status !== AgendaRunnerStatus.Completed) {
      if (state.status === AgendaRunnerStatus.Running) {
        this.agendaService.updateRunnerState({
          rtcMeetingID: this.rtcMeetingID,
        });
      }
      return;
    }

    this.processing = true;
    this.meetingService
      .postAIData(
        `/calendar/update-meeting-creation-agenda/${this.rtcMeetingID}?temporary_meeting_id=${state.request?.temporary_meeting_id}`,
        { temporary_meeting_id: state.request?.temporary_meeting_id }
      )
      .subscribe({
        next: async (res: any) => {
          this.processing = false;
          this.agendaService.clearRunnerState();
        },
        error: (err: HttpErrorResponse) => {
          this.processing = false;
        },
      });
  }

  saveMeetingSkills() {
    if (!this.skill_match) {
      return;
    }
    const payload = {
      meeting_id: this.rtcMeetingID,
      skill_match: this.skill_match.team_member_matches,
      overall_meeting_skill_match: this.skill_match?.overall_skill_match,
      suggested_skills: this.suggested_skills, //Array.from(this.suggested_skills, (e: any) => e.skill),
      added_participants: [...this.selectedTeamMembersId, this.userId],
      meeting_agenda: this.meetingAgenda,
      skill_distribution: this.skill_match.skill_distribution,
    };
    this.processing = true;
    this.meetingService
      .postAIData(`/calendar/receive-meeting-skill-match`, payload)
      // .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: async (res: any) => {
          this.processing = false;
        },
        error: (err: HttpErrorResponse) => {
          this.processing = false;
        },
      });
  }

  submitMeetingSuggestedSkills() {
    if (this.participantSuggestedSkills?.length === 0) {
      return;
    }

    const payload: SkillSuggestion = {
      MeetingId: this.meetingID,
      UserSkills: this.participantSuggestedSkills.map((d) => ({
        UserId: d.auth_user_id,
        Skills: d.suggested_skills,
      })),
    };

    this.processing = true;
    this.meetingService.saveSkillSuggestion(payload).subscribe({
      next: async (res: any) => {
        this.processing = false;
      },
      error: (err: HttpErrorResponse) => {
        this.processing = false;
      },
    });
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.tenant = comp.tenant;
        this.userProfile = comp.user;
        this.userId = comp.user.Id;
        this.userEmail = comp.user.Email;
      });
  }

  // setTimeDate(value: any) {
  //   this.startDate = new Date(value.value);
  // }

  openTimePicker(val: any, ctrlKey: string) {}

  updateData(val: any, ctrlKey: string) {
    console.log(val);

    if (val.id) {
      this.updateFormValue('meetingNotificatonTime', val.id);
      this.updateMeetingNotificationFormValue(val.id);
      return;
    }
    this.menuTrigger.openMenu();
    return;
  }

  updateFrequencies(val: any) {
    console.log(val);

    if (val.id !== 'custom') {
      this.updateMeetingFreqFormValue(val.id);
      return;
    }
    this.openFrequencyModal();
    // this.frequencyTrigger.openMenu();
    return;
  }

  openFrequencyModal() {
    // console.log(this.openModal);

    // if (!this.openModal) {
    //   return;
    // }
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
              this.customMeetingFreqencyForm
                .get('repeatEndOn')
                ?.setValue(res.form.repeatEndOn);
            }

            if (res.form.repeatAfter) {
              this.customMeetingFreqencyForm.get('repeatAfter')?.enable();
              this.customMeetingFreqencyForm
                .get('repeatAfter')
                ?.setValue(res.form.repeatAfter);
            }

            this.updateFormValue(
              'meetingFrequency',
              res?.customMeetingFrequency
            );
            // this.openModal = false;
          }
        },
      });
  }

  updateFormLoc(val: any) {
    if (val.id !== 'Online') {
      this.loc = '';
      this.form.get('location')?.setValue('');
      return;
    }
    this.form.get('location')?.setValue(val.id);
    this.loc = 'Online';
  }
  updateFormPrivacy(val: any) {
    console.log(val);
    this.form.get('isPrivate')?.setValue(val);
  }

  updateOwner(member: any) {
    this.meetingOwner = this.userTeamMembers.find(
      (profile) => profile.Id == member.id
    );
    setTimeout(() => {
      this.showAssigneeComponent = false;
    }, 100);
  }

  setDateValue(field: string, value: any) {
    if (field === 'startDate') {
      const endDate = moment(value).add(30, 'm').toDate();
      this.updateFormValue(field, value);
      this.updateFormValue('endDate', endDate.toISOString());
      return;
    }
    this.updateFormValue(field, value);
  }

  async fileUpload(el: any, uploader: HTMLInputElement) {
    this.fileOversize = false;
    const maxSize = 50 * 1024 * 1024;
    let totalSize = this.fileData.reduce((size, file) => size + file.size, 0);

    for await (const element of el.target.files) {
      totalSize += element.size;
      if (totalSize > maxSize) {
        this.toastr.warning('File size exceeds 50MB');
        this.fileOversize = true;
        return;
      }
      this.fileData.push(element);
    }

    uploader.value = '';
  }

  fileToBase64(file: File) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const stringData = reader.result as string;
        resolve({
          Base64String: stringData,
          FileName: file.name,
        });
      };

      reader.onerror = () => {
        reject('Failed to convert file');
      };

      reader.readAsDataURL(file);
    });
  }

  async convertToBase64() {
    if (!this.fileData || this.fileData.length === 0) {
      return;
    }

    this.base64Files = [];

    for (const file of this.fileData) {
      const data = await this.fileToBase64(file);
      this.base64Files.push(data);
    }
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }

  // New Implementation
  addTeamMember() {
    this.dialog
      .open(AddTeamMemberComponent, {
        data: {
          meeting_agenda: this.meetingAgenda,
          suggested_skills: this.suggested_skills,
          selectedTeamMembers: this.selectedTeamMembers,
          selectedTeamMembersId: this.selectedTeamMembersId,
          participantSuggestedSkills: this.participantSuggestedSkills,
          meetingOwner: this.meetingOwner,
          skill_match: this.skill_match,
        },
        panelClass: 'participant-modal',
      })
      .afterClosed()
      .subscribe({
        next: (res: any) => {
          if (res) {
            if (res?.selectedTeamMembers) {
              this.selectedTeamMembers = res?.selectedTeamMembers;
              this.selectedTeamMembersId = this.selectedTeamMembers.map(
                (rec) => rec.id
              );

              setTimeout(() => {
                this.calculateItemsPerRow();
              }, 200);
            }
            console.log(res);
            if (res?.participantSuggestedSkills?.length > 0) {
              this.participantSuggestedSkills = res?.participantSuggestedSkills;
            }

            if (res?.skill_match) {
              this.skill_match = res?.skill_match;
              this.efficiencyList = Object.entries(
                this.skill_match?.skill_distribution
              ).map(([title, data]) => ({ title, data }));
            } else {
              this.skillMatch();
            }
          }
        },
      });
  }

  removeTeamMember(index: any, email: string, id: string) {
    this.selectedTeamMembers.splice(index, 1);
    this.selectedTeamMembersId = this.selectedTeamMembers.map((rec) => rec.id);
    this.skillMatch();
    setTimeout(() => {
      this.calculateItemsPerRow();
    }, 200);
    this.participantSuggestedSkills = this.participantSuggestedSkills.filter(
      (e: any) => e.auth_user_id != id
    );
  }

  generateAgenda() {
    this.agendaService.startRunner({
      temporary_meeting_id: this.uuid,
      subdomain: this.tenant.Subdomain,
      meeting_duration: this.meeting_duration || 0,
      meeting_title: this.form.value.summary || '',
      meeting_location: this.form.value.location || 'Online',
      meeting_link: '',
      meeting_owner_id: this.meetingOwner?.id ?? '',
      meeting_start_datetime: this.form.value.startDate || '',
      member_ids: [...this.selectedTeamMembersId, this.userId],
    });

    this.dialog
      .open(AgendaModalComponent, {
        panelClass: 'generate-agenda-modal',
        maxWidth: '1300px',
      })
      .afterClosed()
      .subscribe({
        next: (response: boolean | File) => {
          this.agendaService.temporary_id.next(this.uuid);
          this.createdAgenda = true;

          if (response instanceof File) {
            this.fileData.push(response);
          }
        },
      });
  }

  viewAgenda() {
    this.dialog
      .open(AgendaModalComponent, {
        panelClass: 'generate-agenda-modal',
        maxWidth: '1300px',
      })
      .afterClosed()
      .subscribe({
        next: (response: boolean | File) => {
          if (response instanceof File) {
            this.fileData.push(response);
          }
        },
      });
  }

  // getStartandDueDateRange(startDate: string, dueDate: string) {
  //   this.meeting_duration = this.meetingDuration();
  //   this.meeting_duration_string = this.timeConverterPipe.transform(
  //     this.meetingDuration() + ' minutes'
  //   );
  //   return new DateRange(
  //     startDate ? new Date(startDate) : null,
  //     dueDate ? new Date(dueDate) : null
  //   );
  // }

  setMeetingDuration() {
    this.meeting_duration = this.meetingDuration();
    this.meeting_duration_string = this.timeConverterPipe.transform(
      this.meetingDuration() + ' minutes'
    );
  }

  setStartandDueDate(event: DateRange<Date | null | undefined>) {
    const startDate = event.start ? moment(event.start).format(ISO_FORMAT) : '';
    const endDate = event.end ? moment(event.end).format(ISO_FORMAT) : '';

    this.dateRange = new DateRange(event.start, event.end);
    this.setDateValue('startDate', startDate);
    this.setDateValue('startTime', startDate);
    this.setDateValue('endDate', endDate);
    this.setDateValue('endTime', endDate);
    this.setMeetingDuration();
  }

  showMembers() {
    setTimeout(() => {
      this.showAssigneeComponent = !this.showAssigneeComponent;
    }, 100);
  }

  calculateItemsPerRow(): void {
    const containerWidth = this.attendees.nativeElement.offsetWidth;
    const chipWidth =
      this.attendees.nativeElement.querySelector('.attendee')?.offsetWidth;

    if (containerWidth && chipWidth) {
      this.attendeesRowCount = Math.floor(containerWidth / (chipWidth + 12)); // 8px is the gap
    }
  }

  skillMatch() {
    const added_participants = [
      ...this.selectedTeamMembersId.filter((value: any) => !!value),
      this.userId,
    ];
    const payload = {
      suggested_skills: this.suggested_skills,
      added_participants,
      meeting_agenda: this.meetingAgenda,
    };

    // payload.added_participants.push(this.meetingOwner?.id);

    this.processingEfficiency = true;
    this.meetingService
      .getSkillMatch(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.processingEfficiency = false;
          this.skill_match = res;
          this.efficiencyList = Object.entries(res?.skill_distribution).map(
            ([title, data]) => ({ title, data })
          );
        },
        error: (err: HttpErrorResponse) => {
          this.processingEfficiency = false;
        },
      });
  }

  removeDocument(url: string) {
    const index = this.attachments.findIndex((d) => d === url);

    if (index !== -1) {
      this.attachments.splice(index, 1);
    }
  }

  removeFile(index: number) {
    this.fileData.splice(index, 1);
  }

  getSuggestedSkills() {
    if (!this.editMeetingID) return;
    this.meetingService.getSkillSuggestions(this.editMeetingID).subscribe({
      next: (response) => {
        if (response.Data) {
          this.participantSuggestedSkills = response.Data.UserSkills.map(
            (d) => ({ auth_user_id: d.UserId, suggested_skills: d.Skills })
          );
        }
      },
    });
  }
}
