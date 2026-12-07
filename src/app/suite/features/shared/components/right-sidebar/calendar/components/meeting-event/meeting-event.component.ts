import { Component, Input, OnInit } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as moment from 'moment';
import { Subject, takeUntil } from 'rxjs';
import { MeetingDetailsComponent } from 'src/app/suite/features/product-packages/features/jobble-calendar/modals/meeting-details/meeting-details.component';
import {
  BookedExternalMeeting,
  IMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { environment } from 'src/environments/environments';
const ISO_DATE_FORMAT = 'YYYY-MM-DDT00:00:00';
const ISO_DATETIME_FORMAT = 'YYYY-MM-DDTHH:mm:ss';

@Component({
  selector: 'app-meeting-event',
  templateUrl: './meeting-event.component.html',
  styleUrls: ['./meeting-event.component.scss'],
})
export class MeetingEventComponent implements OnInit {
  @Input() meeting!: IMeeting | BookedExternalMeeting;
  iconBaseUrl = environment.assetsIconsBaseUrl;
  timeUnits = ['second', 'minute', 'hour', 'week', 'month', 'years'];
  user!: any;
  userId!: string;
  unsubscribe$ = new Subject<void>();

  constructor(private dialog: MatDialog, private store: Store) {}

  ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUserId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => (this.userId = el));
    this.store
      .select(AuthActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => (this.user = el));
  }

  get meetingId() {
    let id = '';

    if ('MeetingId' in this.meeting) id = this.meeting.MeetingId;
    if ('ExternalMeeting' in this.meeting) {
      id = this.meeting.ExternalMeeting.MeetingId ?? '';
    }
    return id;
  }

  get name() {
    let name = '';
    if ('Name' in this.meeting) name = this.meeting.Name;
    if ('ExternalMeeting' in this.meeting)
      name = this.meeting.ExternalMeeting.MeetingName;
    return name;
  }

  get startDate() {
    let startDate = '';
    if ('StartDate' in this.meeting) startDate = this.meeting.StartDate!;
    if ('ExternalMeeting' in this.meeting) {
      startDate = this.meeting.SelectedDateAndTime;
    }
    return startDate;
  }

  get endDate() {
    let endDate = '';
    if ('EndDate' in this.meeting) endDate = this.meeting.EndDate!;
    if ('ExternalMeeting' in this.meeting) {
      endDate = moment(this.meeting.SelectedDateAndTime)
        .add(this.meeting.DurationInMinutes, 'minutes')
        .format(ISO_DATETIME_FORMAT);
    }
    return endDate;
  }

  get duration() {
    let duration = '';
    if ('MeetingDuration' in this.meeting) {
      duration = this.meeting.MeetingDuration;
    }
    if ('ExternalMeeting' in this.meeting) {
      duration = `${this.meeting.DurationInMinutes}mins`;
    }
    return duration;
  }

  get time() {
    const start = moment(this.startDate).format('hh:mm A');
    const end = moment(this.endDate).format('hh:mm A');

    return `${start} - ${end} (${this.duration})`;
  }

  openMeetingDetails() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '350px';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '500px';
    dialogConfig.maxWidth = '500px';
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = {
      event: {
        id: this.meeting.Id,
        start: moment(this.startDate).toDate(),
        end: moment(this.endDate).toDate(),
        title: this.name,
        meta: this.meeting,
      },
      userID: this.userId,
      user: this.user,
    };
    this.dialog.open(MeetingDetailsComponent, dialogConfig);
  }
}
