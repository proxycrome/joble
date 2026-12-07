import { Component, Input, OnInit } from '@angular/core';
import {
  ChatBotActionMeeting,
  ChatBotActionMeetingDetails,
} from '../../../../models/chat/chat-bot';
import { TeamMemberModel } from '../../../../models/team/team-member.model';
import { Store } from '@ngrx/store';
import {
  selectAllTeamMembers,
  selectTeamMembersByEmail,
} from '@store/team-member.store';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import * as moment from 'moment';
import { UiStateService } from '../../../../services/ui-state.service';
import { RightMenu } from '../../../../models/menu/menu.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bot-meeting-card',
  templateUrl: './bot-meeting-card.component.html',
  styleUrls: ['./bot-meeting-card.component.scss'],
})
export class BotMeetingCardComponent implements OnInit {
  @Input() public meeting!: ChatBotActionMeeting;
  @Input() public details?: ChatBotActionMeetingDetails;

  participants: TeamMemberProfile[] = [];

  constructor(
    private store: Store,
    private uiService: UiStateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const emails = JSON.parse(
      (this.meeting.participants_emails ?? '[]').replace(/'/g, '"')
    );
    this.store.select(selectTeamMembersByEmail(emails)).subscribe((members) => {
      this.participants = members;
    });
  }

  get participantCount() {
    return this.participants.length;
  }

  get startTime() {
    return moment(this.meeting.datetime).toDate();
  }

  get endTime() {
    return moment(this.meeting.datetime)
      .add(Number(this.meeting.duration ?? 0), 'minutes')
      .toDate();
  }

  getUserName(participant: TeamMemberModel) {
    return `${participant.FirstName ?? ''} ${
      participant.LastName ?? ''
    }`.trim();
  }

  join() {
    window.open(this.details?.meeting_url, '_blank');
  }

  onViewCalendar() {
    const RIGHTMENU = new RightMenu();
    const date = this.meeting.datetime
      ? new Date(this.meeting.datetime)
      : new Date();
    this.uiService.setActiveMenu(RIGHTMENU.menuList[1]);
    this.uiService.setCalendarActiveDate(date);
  }

  gotoAgenda(id: string): void {
    this.router.navigate(['/suite/pkg/calendar/meeting-agenda', id], {
      queryParams: { meetingId: this.details?.meeting_id },
    });
  }
}
