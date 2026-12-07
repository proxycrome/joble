import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from '../../../avatar/avatar.module';
import { environment } from 'src/environments/environments';
import { MatDialog } from '@angular/material/dialog';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import {
  CHAT_CALL_FORMAT,
  CHAT_CALL_TYPE,
  FileDto,
  USER_STATUS_MAP,
  USER_STATUSES,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { NavTabModule } from 'src/app/suite/features/product-packages/features/chat/pages/ai-wiki/components/nav-tab/nav-tab.module';
import { Store } from '@ngrx/store';
import { selectTeamMemberById } from '@store/team-member.store';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { TeamMemberModel } from '../../../../models/team/team-member.model';
import { removeFromSidebar } from '@store/chat-sidebar.store/chat-sidebar.action';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { AttachmentViews } from '../../../../models/chat';
import { ChatService } from '../../../../services/chat.service';
import { MeetingModalComponent } from 'src/app/suite/features/product-packages/features/jobble-calendar/modals/meeting-modal/meeting-modal.component';

@Component({
  selector: 'app-user-chat-profile',
  standalone: true,
  imports: [CommonModule, AvatarModule, NavTabModule],
  templateUrl: './user-chat-profile.component.html',
  styleUrls: ['./user-chat-profile.component.scss'],
})
export class UserChatProfileComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) userId!: string;
  @Input() chatUserId?: string;
  @Input() chatId?: string;

  public iconAssets = environment.assetsIconsBaseUrl;
  public iconImages = environment.assetsImagesBaseUrl;
  public isCurrentUser = false;
  public profile?: TeamMemberModel;
  public tabs = [
    { name: 'Media', mode: AttachmentViews.Media },
    { name: 'Link', mode: AttachmentViews.Link },
    { name: 'Document', mode: AttachmentViews.Document },
  ];
  public activeAttachmentTab = this.tabs[0].mode;
  public attachments: {
    [AttachmentViews.Document]: any[];
    [AttachmentViews.Link]: any[];
    [AttachmentViews.Media]: any[];
  } = {
    [AttachmentViews.Document]: [],
    [AttachmentViews.Link]: [],
    [AttachmentViews.Media]: [],
  };
  public media: FileDto[] = [];
  public documents: FileDto[] = [];
  public AttachmentViews = AttachmentViews;
  public CHAT_CALL_FORMAT = CHAT_CALL_FORMAT;
  private refresh$ = new BehaviorSubject<boolean>(true);
  private unsubscriber = new Subject<void>();

  constructor(
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private dialog: MatDialog,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.refresh$.pipe(takeUntil(this.unsubscriber)).subscribe(() => {
      this.store
        .select(selectTeamMemberById(this.userId))
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((member) => {
          this.profile = member;
        });

      this.store
        .select(selectChatUser)
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((user) => {
          this.isCurrentUser = user?.jobProUserId === this.userId;
        });

      this.chatService
        .getChatUserFiles(this.chatId!, this.chatUserId!)
        .subscribe((files: FileDto[]) => {
          this.media = files.filter(
            (file) => this.isImage(file) || this.isVideo(file)
          );

          this.documents = files.filter((file) => this.isOther(file));
        });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.refresh$.next(true);
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  isAudio(file: FileDto) {
    return file.type.includes('audio');
  }

  isVideo(file: FileDto) {
    return file.type.includes('video');
  }

  isImage(file: FileDto) {
    return file.type.includes('image');
  }

  isOther(file: FileDto) {
    return !(this.isAudio(file) || this.isVideo(file) || this.isImage(file));
  }

  get name() {
    return `${this.profile?.FirstName ?? ''} ${
      this.profile?.LastName ?? ''
    }`.trim();
  }

  get designation() {
    return this.profile?.Designation ?? '';
  }

  get departments() {
    return [];
  }

  get bio() {
    return this.profile?.Bio ?? 'NA';
  }

  get phone() {
    return this.profile?.PhoneNumber ?? 'NA';
  }

  get email() {
    return this.profile?.Email ?? 'NA';
  }

  get avatar() {
    return {
      username: this.name,
      profilePictureUrl: this.profile?.ProfilePictureUrl,
    };
  }

  get status() {
    const unknown = USER_STATUS_MAP[USER_STATUSES.UNKNOWN];
    if (!this.profile || !this.profile.Status) return unknown;
    return USER_STATUS_MAP[this.profile.Status] ?? unknown;
  }

  createMeeting() {
    this.dialog.open(MeetingModalComponent, {
      minHeight: '50vh',
      maxHeight: '90vh',
      minWidth: '90vw',
      maxWidth: '90vw',
      panelClass: 'custom-popup-child',
      data: { members: [{ id: 'email here' }] },
    });
  }

  createTodo() {}

  // startVideoCall() {
  //   if (!this.chatId) return;
  //   this.chatSocketService.startVideoCall(
  //     this.chatId,
  //     CHAT_CALL_TYPE.DM,
  //     this.name
  //   );
  // }

  // startAudioCall() {
  //   if (!this.chatId) return;
  //   this.chatSocketService.startAudioCall(
  //     this.chatId,
  //     CHAT_CALL_TYPE.DM,
  //     this.name
  //   );
  // }

  startCall(callFormat = CHAT_CALL_FORMAT.AUDIO) {
    const jobProUserID = this.userId;
    this.chatService.startChat(jobProUserID, {
      callFormat,
      jobProUserID,
    });
  }

  startChat() {
    this.chatService.startChat(this.userId);
  }

  selectTab(mode: number) {
    this.activeAttachmentTab = mode;
  }

  close() {
    this.store.dispatch(removeFromSidebar({ id: this.chatId! }));
  }
}
