import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { SharedAvatarModule } from '../../../../../../../shared/shared-avatar.module';

@Component({
  selector: 'app-participant-card',
  standalone: true,
  imports: [CommonModule, SharedAvatarModule],
  templateUrl: './participant-card.component.html',
  styleUrls: ['./participant-card.component.scss'],
})
export class ParticipantCardComponent {
  @Input() participant!: TeamMemberModel;
  @Input() participationScore = 0;
  @Input() skillMatchScore = 0;

  get name() {
    return `${this.participant.FirstName ?? ''} ${
      this.participant.LastName ?? ''
    }`.trim();
  }
}
