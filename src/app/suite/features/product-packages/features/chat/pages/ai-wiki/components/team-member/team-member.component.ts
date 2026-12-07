import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  Signal,
  SimpleChanges,
} from '@angular/core';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { AccessMenuComponent } from '../access-menu/access-menu.component';
import {
  WikiMemberAccessStatus,
  WikiTeamMember,
} from 'src/app/suite/features/shared/models/wiki';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { updateWikiTeamMembersAccess } from '@store/wiki-team-member/wiki-team-member.actions';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { selectCurrentUser } from '@store/auth.store';
import { NgIf } from '@angular/common';

const WikiAccessStatusMap = {
  [WikiMemberAccessStatus.Access]: 'Access',
  [WikiMemberAccessStatus.NoAccess]: 'No Access',
};

@Component({
  selector: 'app-team-member',
  standalone: true,
  imports: [FormElementsModule, AvatarModule, AccessMenuComponent, NgIf],
  templateUrl: './team-member.component.html',
  styleUrls: ['./team-member.component.scss'],
})
export class TeamMemberComponent implements OnInit, OnChanges {
  @Input() member!: WikiTeamMember;
  @Input() selected = false;
  @Output() selectChanged = new EventEmitter<WikiTeamMember>();

  public profile!: TeamMemberProfile;
  public WikiAccessStatusMap = WikiAccessStatusMap;
  public accessStatus!: WikiMemberAccessStatus;
  public currentUser: Signal<UserModel | null | undefined>;

  constructor(private readonly store: Store) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  ngOnInit(): void {
    this.setProfile();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.accessStatus = this.member.AccessStatus;
    this.setProfile();
  }

  setProfile() {
    this.profile = {
      username: `${this.member.FirstName} ${this.member.LastName}`,
      profilePictureUrl: '', //member.ProfilePictureUrl,
    };
  }

  onSelectMember() {
    this.selectChanged.emit(this.member);
  }

  updateAccessStatus(status: WikiMemberAccessStatus) {
    this.accessStatus = status;
    this.store.dispatch(
      updateWikiTeamMembersAccess({
        request: {
          AccessUpdates: [{ AccessStatus: status, UserId: this.member.UserId }],
        },
      })
    );
  }
}
