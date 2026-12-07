import { NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ITeamMember } from 'src/app/suite/features/shared/models/project/meeting.model';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';

@Component({
  selector: 'app-meeting-attendee',
  standalone: true,
  imports: [SharedAvatarModule, NgIf],
  templateUrl: './meeting-attendee.component.html',
  styleUrls: ['./meeting-attendee.component.scss'],
})
export class MeetingAttendeeComponent {
  @Input({ required: true }) member!: ITeamMember;

  get name() {
    return `${this.member?.FirstName ?? ''} ${
      this.member?.LastName ?? ''
    }`.trim();
  }

  get email() {
    return this.member.Email ?? '';
  }
}
