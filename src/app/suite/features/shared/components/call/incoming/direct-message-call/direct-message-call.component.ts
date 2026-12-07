import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CHAT_CALL_FORMAT,
  ChatCall,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { environment } from 'src/environments/environments';
import { Store } from '@ngrx/store';
import {
  selectTeamMemberById,
  selectTeamMembersById,
} from '@store/team-member.store';
import { TeamMemberModel } from '../../../../models/team/team-member.model';
import { Subject, takeUntil } from 'rxjs';
import { AvatarModule } from '../../../avatar/avatar.module';
import { CallService } from '../../services/call.service';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';

@Component({
  selector: 'app-direct-message-call',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './direct-message-call.component.html',
  styleUrls: ['./direct-message-call.component.scss'],
})
export class DirectMessageCallComponent implements OnInit, OnDestroy {
  @Input() callData!: ChatCall;
  @Input() public user?: ChatUser;
  @Output() accept = new EventEmitter<void>();
  @Output() reject = new EventEmitter<void>();

  public caller?: TeamMemberModel;
  public isMaximised = false;
  public readonly iconAssets = environment.assetsIconsBaseUrl;
  public avatarSize = 70;
  public participants: TeamMemberProfile[] = [];
  private unsubscriber = new Subject<void>();
  constructor(
    private readonly callService: CallService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectTeamMemberById(this.callData.callerJobProUserId ?? ''))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((member) => {
        this.caller = member;
      });

    const participants = (this.callData.participants || []).filter(
      (id) => id !== this.user?.jobProUserId
    );
    this.store
      .select(selectTeamMembersById(participants))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        this.participants = members.map((d) => ({
          username: `${d?.FirstName ?? ''} ${d?.LastName ?? ''}`,
          profilePictureUrl: d?.ProfilePictureUrl,
        }));
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get title() {
    let text = '';
    switch (this.callData.format) {
      case CHAT_CALL_FORMAT.AUDIO:
        text = 'Voice';
        break;
      case CHAT_CALL_FORMAT.VIDEO:
        text = 'Video';
        break;
    }
    return `${text} call`.trim();
  }

  get callerName() {
    return this.callerProfile.username;
  }

  get callerProfile() {
    return {
      username:
        this.callData.callerName ||
        `${this.caller?.FirstName ?? ''} ${this.caller?.LastName}`,
      profilePictureUrl: this.caller?.ProfilePictureUrl,
    };
  }

  onAccept() {
    this.accept.next();
  }

  onReject() {
    this.reject.next();
  }

  onMinimise() {
    if (this.isMaximised) {
      return this.setMaximize();
    }
    this.callService.isMinimised$.next(true);
  }

  onMaximise() {
    this.setMaximize(!this.isMaximised);
  }

  setMaximize(maximised = false) {
    this.isMaximised = maximised;
    this.avatarSize = this.isMaximised ? 150 : 70;
    this.callService.isMaximised$.next(this.isMaximised);
  }

  get subtitleText() {
    if (this.participants.length === 1) {
      return 'is calling you';
    } else if (this.participants.length > 1) {
      return 'is inviting you to a group call';
    } else {
      return '';
    }
  }
}
