import { Component, Input, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import moment from 'moment';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import { getBrowserTimezone } from 'src/app/suite/features/shared/helpers/date-time.helper';
import {
  BookedExternalMeeting,
  BookingInformationStatus,
  ExternalMeetingOwnerDTO,
  IExternalMeeting,
  ITimezone,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';

const ISO_DATEONLY_FORMAT = 'YYYY-MM-DDT00:00:00';

interface TimeSlot {
  slots: string[];
  id: string;
  am: string[];
  pm: string[];
}

enum BookMeetingViews {
  Dashboard,
  Form,
  Information,
}

@Component({
  selector: 'app-booking-wizard',
  templateUrl: './booking-wizard.component.html',
  styleUrls: ['./booking-wizard.component.scss'],
})
export class BookingWizardComponent implements OnInit {
  @Input() public meeting?: IExternalMeeting;
  @Input() public meetingOwner?: ExternalMeetingOwnerDTO;
  @Input() public meetingOwnerCompany?: any;
  @Input() public meetingLocation = '';
  @Input() public bookedMeeting?: BookedExternalMeeting;
  @Input() public infoStatus = BookingInformationStatus.Scheduled;

  public timeSlotMap: Record<string, TimeSlot> = {};
  public selectedSlot?: TimeSlot;
  public previousSelectedSlot?: TimeSlot;
  public minDate = new Date();
  public maxDate = new Date();
  public dateFilter = (d: Date | null): boolean => {
    const key = moment(d).format(ISO_DATEONLY_FORMAT);
    const item = this.timeSlotMap[key];
    let filtered = item ? item.slots.length > 0 : false;
    return filtered;
  };
  public selectedDate: Date | null = null;
  public selectedTime: string | null = null;
  public selectedTimezone?: ITimezone;
  public timeZoneList = TIME_ZONES;
  public timeZoneListFilter = TIME_ZONES;
  public currentView = BookMeetingViews.Dashboard;
  public BookMeetingViews = BookMeetingViews;
  public bookingForm!: FormGroup<{
    name: FormControl;
    email: FormControl;
    location: FormControl;
    information: FormControl;
    custom: FormGroup<{ questions: FormArray<FormGroup> }>;
  }>;
  bookedEndTime = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly meetingService: MeetingService
  ) {}

  ngOnInit(): void {
    this.selectedTimezone = getBrowserTimezone();
    this.minDate = moment(this.meeting?.CanBookStartDate).toDate();
    this.maxDate = moment(this.meeting?.CanBookEndDate).toDate();
    this.setForm();
    this.computeTimePeriods();
    this.setBookedEndTime();
  }

  setBookedEndTime() {
    if (!this.bookedMeeting) return;

    const date = moment(this.bookedMeeting.SelectedDateAndTime);
    date.add(this.meeting?.MeetingDuration, 'minutes');
    this.bookedEndTime = date.format('hh:mm A');
  }

  computeTimePeriods() {
    if (!this.meeting || !this.meeting.ExternalMeetingTimeBreakDowns) return;

    const breakdowns = this.meeting.ExternalMeetingTimeBreakDowns;
    breakdowns.forEach((item) => {
      if (item.Date) {
        const key = moment(item.Date)
          .startOf('day')
          .format(ISO_DATEONLY_FORMAT);

        const slots = (
          item.TimeBreakDown !== '' ? item.TimeBreakDown.split(',') : []
        ).filter((slot: string) => {
          const now = moment();
          const [hours, minutes] = slot.split(':').map((d) => Number(d));
          const currentDate = moment(item.Date)
            .startOf('days')
            .set('hours', hours)
            .set('minutes', minutes);
          const distanceInMinutes = currentDate.diff(now, 'minutes');

          if (currentDate.isSame(now, 'day')) {
            return distanceInMinutes >= 30;
          }

          return !(item.SelectedTimeSlots ?? '').trim().includes(slot.trim());
        });

        const am: string[] = [];
        const pm: string[] = [];
        for (const slot of slots) {
          const [hours, minutes] = slot.split(':').map((d) => Number(d));
          const date = moment().set('hours', hours).set('minutes', minutes);

          if (date.hour() >= 12) {
            pm.push(date.format('HH:mm'));
            continue;
          }
          am.push(slot);
        }

        this.timeSlotMap[key] = { slots, am, pm, id: item.Id };
      }
    });
  }

  onSelectDate() {
    const key = moment(this.selectedDate).format(ISO_DATEONLY_FORMAT);
    this.selectedSlot = this.timeSlotMap[key];
    this.selectedTime = null;
  }

  selectTime(time: string, period: string) {
    this.selectedTime = time;
  }

  search(term: string) {
    let filter = term.toLowerCase();
    this.timeZoneList = this.timeZoneListFilter.filter(
      (option: any) =>
        option.name.toLowerCase().includes(filter) ||
        option.id.toLowerCase().includes(filter) ||
        option.value.toLowerCase().includes(filter)
    );
  }

  setView(view: BookMeetingViews) {
    this.currentView = view;
  }

  goBack() {
    let view = --this.currentView;
    view = view < 0 ? 0 : view;
    this.setView(view);
  }

  confirm() {
    if (!this.selectedSlot) return;

    this.lockOrUnLockBookingSlot(this.previousSelectedSlot?.id, false);
    this.previousSelectedSlot = this.selectedSlot;
    this.lockOrUnLockBookingSlot(this.selectedSlot.id);
    this.setView(BookMeetingViews.Form);
  }

  lockOrUnLockBookingSlot(id?: string, lock = true) {
    if (!id) return;

    this.meetingService
      .lockOrUnLockExternalBooking({
        TimeBreakDownId: id,
        ExternalMeetingId: this.meeting?.Id!,
        Lock: lock,
      })
      .subscribe({ next: () => {}, error: () => {} });
  }

  setForm() {
    const settings = this.meeting?.ExternalMeetingQuestion;
    const customQuestions = this.meeting?.CustomQuestion ?? [];
    const answers = this.bookedMeeting?.CustomQuestionAnswer || [];

    this.bookingForm = this.fb.group({
      name: [
        this.bookedMeeting?.FullName ?? '',

        settings?.AskFullName && settings?.FullNameRequired
          ? [Validators.required]
          : [],
        ,
      ],
      email: [
        this.bookedMeeting?.Email ?? '',

        settings?.EmailRequired ? [Validators.required, Validators.email] : [],
        ,
      ],
      information: [
        this.bookedMeeting?.AdditionalInfo ?? '',
        settings?.AdditionalInfoRequired ? [Validators.required] : [],
      ],
      location: [
        this.bookedMeeting?.Location ?? '',

        settings?.AskLocation && settings?.LocationRequired
          ? [Validators.required]
          : [],
        ,
      ],
      custom: this.fb.group({
        questions: this.fb.array(
          customQuestions.map((question) => {
            const answer = answers.find((d) => d.Id === question.Id);
            return this.fb.group({
              CustomQuestionId: question.Id,
              Question: question.Question,
              Answer: answer?.Answer ?? '',
            });
          })
        ),
      }),
    });
  }

  onCompletedSchedule(data: BookedExternalMeeting) {
    this.bookedMeeting = data;
    this.setView(BookMeetingViews.Information);
  }
}
