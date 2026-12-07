import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from '../../../avatar/avatar.module';
import { ChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { selectTeamMemberById } from '@store/team-member.store';
import { environment } from 'src/environments/environments';
import { TimeFromNowPipe } from '../../../../pipes/time-from-now.pipe';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { SafePipe } from '../../../../pipes/safe.pipe';
import { ChatService } from '../../../../services/chat.service';

@Component({
  selector: 'app-chat-pin-message',
  standalone: true,
  imports: [AvatarModule, TimeFromNowPipe, SafePipe],
  templateUrl: './chat-pin-message.component.html',
  styleUrls: ['./chat-pin-message.component.scss'],
})
export class ChatPinMessageComponent implements OnInit {
  @Input({ required: true }) message!: ChatMessage;
  public readonly iconAssets = environment.assetsIconsBaseUrl;
  public sender?: TeamMemberProfile;
  public text = '';

  constructor(
    private readonly chatService: ChatService,
    private readonly chatFormatService: ChatFormatService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectTeamMemberById(this.senderJobProUserId))
      .subscribe((member) => {
        if (member) {
          this.sender = {
            designation: member.Designation,
            username: `${member.FirstName ?? ''} ${
              member.LastName ?? ''
            }`.trim(),
            profilePictureUrl: member.ProfilePictureUrl,
            status: member.Status,
          };
        }
      });
    this.text = `${this.chatFormatService.getMessageText(this.message)}`;
  }

  get senderJobProUserId() {
    const jobProUserID =
      typeof this.message.sender === 'object' &&
      'jobProUserId' in this.message.sender
        ? this.message.sender.jobProUserId
        : this.message.senderJobProUserId ?? '';
    return jobProUserID;
  }

  get senderName() {
    const name = this.sender?.username ?? '';
    const shorten = name.substring(0, 13);
    return `${shorten}${name.length !== shorten.length ? '...' : ''}`;
  }

  togglePin() {
    this.chatService.togglePinMessage(
      this.message.id!,
      this.message.chatId,
      !this.message.isPinned
    );
  }
}
