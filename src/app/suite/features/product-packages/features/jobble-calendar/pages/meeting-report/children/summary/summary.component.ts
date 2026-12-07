import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import * as MeetingStore from '@store/meeting.store';
import {
  BehaviorSubject,
  combineLatest,
  Observable,
  Subject,
  takeUntil,
} from 'rxjs';
import { MeetingNoteContainer } from 'src/app/suite/features/shared/models/meeting';
import {
  BookedExternalMeeting,
  IMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { AIMeetingNote } from 'src/app/suite/features/shared/models/transcript';
import { TranscriptService } from 'src/app/suite/features/shared/services/transcript.service';
import { environment } from 'src/environments/environments';

enum NoteTabs {
  All,
  AI,
  Personal,
}

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements OnInit, OnDestroy {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  actionList = [
    {
      type: 'To-do',
      start_date: 'To-do created for Tuesday 2nd (5 - 6 PM WAT)',
      comment:
        'Based on the comment made by Lindsay Graham to You “Annabel please send me a list of all staff”',
    },
    {
      type: 'Meeting',
      start_date: 'Meeting created for Tuesday 2nd (5 - 6 PM WAT)',
      comment:
        'Based on the comment made by Ralph Jesse to Everyone“Lets have a meeting to discuss this on Tuesday',
    },
    {
      type: 'Meeting',
      start_date: 'To-do created for Tuesday 2nd (5 - 6 PM WAT)',
      comment:
        'Based on the comment made by Ralph Jesse to Everyone“Lets have a meeting to discuss this on Tuesday',
    },
  ];
  meetingNote = [
    {
      start_date: 'Design Meeting Note (2024- 01- 08 11:04 -GMT +1)',
    },
    {
      start_date: 'Design Meeting Note (2024- 01- 08 11:04 -GMT +1)',
    },
    {
      start_date: 'Design Meeting Note (2024- 01- 08 11:04 -GMT +1)',
    },
    {
      start_date: 'Design Meeting Note (2024- 01- 08 11:04 -GMT +1)',
    },
    {
      start_date: 'Design Meeting Note (2024- 01- 08 11:04 -GMT +1)',
    },
  ];
  noteTabs = [
    // { title: 'All', mode: NoteTabs.All },
    { title: 'Meeting Notes', mode: NoteTabs.AI },
    // { title: 'Personal Notes', mode: NoteTabs.Personal },
  ];
  activeNoteTab: NoteTabs = NoteTabs.AI;
  meetingId?: string | null;
  meeting?: IMeeting | BookedExternalMeeting;
  notes$!: Observable<MeetingNoteContainer[]>;
  notes: MeetingNoteContainer[] = [];
  noteTab$ = new BehaviorSubject(NoteTabs.AI);
  private unsubscribe$ = new Subject<void>();

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    if (this.meetingId) {
      this.store
        .select(MeetingStore.selectMeetingById(this.meetingId))
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((meeting) => {
          this.meeting = meeting;
        });
    }

    combineLatest([this.noteTab$, this.notes$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([tab, notes]) => {
        this.notes = notes.filter((note) => {
          switch (tab) {
            case NoteTabs.AI:
              return !!note.AINote;
            case NoteTabs.Personal:
              return !!note.MeetingNote;
            default:
              return true;
          }
        });
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  get meetingName() {
    if (!this.meeting) return '';
    return this.isExternalMeeting(this.meeting)
      ? this.meeting.ExternalMeeting.MeetingName
      : this.meeting.Name;
  }

  get rtcID() {
    if (!this.meeting) return '';
    return this.isExternalMeeting(this.meeting)
      ? this.meeting.ExternalMeeting.MeetingId
      : this.meeting.MeetingId;
  }

  isExternalMeeting(meeting: any): meeting is BookedExternalMeeting {
    return 'ExternalMeeting' in meeting;
  }

  selectNoteTab(tab: NoteTabs) {
    this.activeNoteTab = tab;
    this.noteTab$.next(tab);
  }
}
