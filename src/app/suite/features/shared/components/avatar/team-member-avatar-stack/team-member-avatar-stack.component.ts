import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamMemberModel } from '../../../models/team/team-member.model';
import { TeamMemberProfile } from '../../../models/chat/chat-team-members.model';
import { AvatarModule } from '../avatar.module';

@Component({
  selector: 'app-team-member-avatar-stack',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './team-member-avatar-stack.component.html',
  styleUrls: ['./team-member-avatar-stack.component.scss'],
})
export class TeamMemberAvatarStackComponent implements OnChanges {
  @Input() members: TeamMemberModel[] = [];
  @Input() max = 4;
  @Input() size = 24;

  public profiles: TeamMemberProfile[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['members']) {
      this.profiles = (changes['members'].currentValue ?? []).map(
        (member: TeamMemberModel) => {
          return {
            profilePictureUrl: member.ProfilePictureUrl,
            username: `${member.FirstName ?? ''} ${member.LastName ?? ''}`,
          };
        }
      );
    }
  }
}
