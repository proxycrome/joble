import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormElementsModule } from '../../../form-elements/form-elements.module';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { selectAllTeamMembers } from '@store/team-member.store';
import { TeamMemberModel } from '../../../../models/team/team-member.model';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { AvatarModule } from '../../../avatar/avatar.module';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { environment } from 'src/environments/environments';
import { selectChatById } from '@store/chat';
import {
  Chat,
  CHAT_EVENTS,
  ChatPayload,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { ToastrService } from 'ngx-toastr';
import { ChatService } from '../../../../services/chat.service';
import * as AuthActions from '@store/auth.store';
import { UserModel } from '../../../../models/user/user.model';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-invite-members',
  imports: [
    FormElementsModule,
    NgFor,
    NgClass,
    NgIf,
    AvatarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './invite-members.component.html',
  styleUrls: ['./invite-members.component.scss'],
  standalone: true,
})
export class InviteMembersComponent implements OnInit, OnDestroy {
  public members: TeamMemberModel[] = [];
  public memberCount = 0;
  public selectedMembers = new Map<string, TeamMemberModel>();
  public imageAssets = environment.assetsImagesBaseUrl;
  public chat?: Chat;
  public isProcessing = false;
  private currentUser?: UserModel | null;
  private search$ = new BehaviorSubject<string>('');
  private unsubscribe = new Subject<void>();
  private unsubscribeMembers = new Subject<void>();
  private unsubscribeChat = new Subject<void>();

  constructor(
    @Inject(DIALOG_DATA)
    public data: {
      chatId: string;
    },
    private readonly chatService: ChatService,
    private readonly chatSocketService: ChatSocketService,
    private readonly store: Store,
    private readonly toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    this.search$.pipe(takeUntil(this.unsubscribe)).subscribe((term) => {
      this.unsubscribeChat.next();
      this.unsubscribeChat.complete();
      this.unsubscribeChat = new Subject<void>();

      this.store
        .select(selectChatById(this.data.chatId))
        .pipe(takeUntil(this.unsubscribeChat))
        .subscribe((chat) => {
          this.chat = chat;

          this.unsubscribeMembers.next();
          this.unsubscribeMembers.complete();
          this.unsubscribeMembers = new Subject<void>();
          this.store
            .select(selectAllTeamMembers)
            .pipe(takeUntil(this.unsubscribeMembers))
            .subscribe((members) => {
              const existingMembers = this.chat?.jobProUserIds ?? [];
              this.memberCount = members.length;
              this.members = members
                .filter((member) => !existingMembers.includes(member.Id))
                .filter((member) => {
                  const { FirstName, LastName, Email } = member;
                  term = term.toLowerCase();

                  return (
                    `${FirstName}`.toLowerCase().trim().includes(term) ||
                    `${LastName}`.toLowerCase().trim().includes(term) ||
                    `${Email}`.toLowerCase().trim().includes(term)
                  );
                });
            });
        });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.unsubscribeMembers.next();
    this.unsubscribeMembers.complete();
  }

  get chatName() {
    if (!this.chat) return '';
    return this.chatService.chatName(this.chat);
  }

  get currentUserName() {
    return `${this.currentUser?.userProfile.FirstName ?? ''} ${
      this.currentUser?.userProfile.LastName ?? ''
    }`.trim();
  }

  getProfile(member: TeamMemberModel): TeamMemberProfile {
    return {
      username: `${member.FirstName ?? ''} ${member.LastName ?? ''}`.trim(),
      profilePictureUrl: member.ProfilePictureUrl,
    };
  }

  trackById(index: number, { Id }: TeamMemberModel) {
    return Id;
  }

  selectMember(member: TeamMemberModel) {
    if (this.selectedMembers.has(member.Id)) {
      this.selectedMembers.delete(member.Id);
    } else {
      this.selectedMembers.set(member.Id, member);
    }
  }

  search(term: string) {
    this.search$.next(term);
  }

  submit() {
    if (!this.chat || this.isProcessing) return;
    this.isProcessing = true;
    const jobProUserIds: string[] = [];
    const emails: string[] = [];
    const usernames: string[] = [];

    const members = Array.from(this.selectedMembers.values());
    for (let i = 0; i < members.length; i++) {
      const member = members[i];
      const { Id, FirstName, LastName, Email } = member;
      jobProUserIds.push(Id);

      const username: string = FirstName ?? LastName;
      if (username) usernames.push(username.trim());
      if (Email) emails.push(Email.trim());
    }

    const payload: ChatPayload = {
      event: CHAT_EVENTS.ADD_USERS_TO_CHAT,
      data: {
        chatId: this.chat.id,
        jobProUserIds,
        emails,
        name: this.chatName,
        addedUsersNames: usernames,
        addedByUserName: this.currentUserName,
      },
      error: null,
    };

    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((payload) => {
      if (payload.event == CHAT_EVENTS.ADD_USERS_TO_CHAT) {
        const label = jobProUserIds.length > 1 ? 'Users' : 'User';
        this.toastr.info(`${label} has been added to circle successfully`);
        this.isProcessing = false;
        this.selectedMembers.clear();
      }
    });
  }
}
