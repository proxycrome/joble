import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from '../../../../../../shared/components/avatar/avatar.module';
import { environment } from 'src/environments/environments';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

@Component({
  selector: 'app-team-member-card',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './team-member-card.component.html',
  styleUrls: ['./team-member-card.component.scss'],
})
export class TeamMemberCardComponent {
  @Input() member!: TeamMemberModel;
  @Output() remove = new EventEmitter<TeamMemberModel>();

  public iconBaseUrl = environment.assetsIconsBaseUrl;

  get profile() {
    const { FirstName, LastName, ProfilePictureUrl } = this.member;
    return {
      username: `${FirstName ?? ''} ${LastName ?? ''}`,
      profilePictureUrl: ProfilePictureUrl,
    };
  }

  onRemove() {
    this.remove.emit(this.member);
  }
}
