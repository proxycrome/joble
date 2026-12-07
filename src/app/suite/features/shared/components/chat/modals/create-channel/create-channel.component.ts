import { Component, Inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ChatSocketService } from '../../../../../product-packages/features/chat/services/chat.socket.service';
import {
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatPayload,
  ChatUser,
  CreateChat,
} from '../../../../../product-packages/features/chat/model/interfaces';
import { ToastrService } from 'ngx-toastr';
import { TeamMemberModel } from '../../../../models/team/team-member.model';
import { Store } from '@ngrx/store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { selectAllTeamMembers } from '@store/team-member.store';

@Component({
  selector: 'app-create-channel',
  templateUrl: './create-channel.component.html',
  styleUrls: ['./create-channel.component.scss'],
})
export class CreateChannelComponent implements OnInit {
  channelForm!: FormGroup;
  isProcessing = false;
  isLoadingTeams = false;
  members: any[] = [];
  membersDB: any[] = [];
  membersControl = new FormControl();
  selectedMemberIds: string[] = [];
  selectedMembersEmails: string[] = [];
  user?: ChatUser;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CreateChannelComponent>,
    private chatSocketService: ChatSocketService,
    private toastr: ToastrService,
    private store: Store
  ) {}

  ngOnInit() {
    this.channelForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      inviteMembers: [false],
      isPrivate: [false],
      logAllActivity: [false],
    });

    // this.isLoadingTeams = true;
    // this.chatSocketService.getTeamMembers().subscribe((result) => {
    //   this.members = result;
    //   this.membersDB = [...result];
    //   this.isLoadingTeams = false;
    // });

    this.store.select(selectChatUser).subscribe((user) => {
      this.user = user;
    });

    this.store.select(selectAllTeamMembers).subscribe((members: any) => {
      members = members.filter(
        (d: TeamMemberModel) => d.Id !== this.user?.jobProUserId
      );
      this.members = members;
      this.membersDB = [...members];
    });
  }

  memberSelected(member: any) {
    this.selectedMemberIds = member.value.map((user: any) => user.Id);
    this.selectedMembersEmails = member.value.map((user: any) => user.Email);
  }

  close() {
    this.dialogRef.close();
  }

  createChat() {
    this.isProcessing = true;
    console.log('selected users: ', this.selectedMemberIds);
    if (this.channelForm.valid) {
      const chat: CreateChat = {
        tenantId: '',
        createdBy: this.user?.id!,
        chatType: CHAT_TYPE.CIRCLE,
        jobProUserIds: this.selectedMemberIds,
        ...this.channelForm.value,
        emails: this.selectedMembersEmails,
      };
      console.log('chat data: ', chat);
      const payload: ChatPayload = {
        event: CHAT_EVENTS.CREATE_CHAT,
        data: chat,
      };

      this.chatSocketService.emitEvent(payload);

      this.chatSocketService.fromEvent().subscribe({
        next: (payload) => {
          if (payload.error && payload.event == CHAT_EVENTS.CREATE_CHAT) {
            this.isProcessing = false;
            this.toastr.error(payload.error);
            return;
          }
          if (payload.event == CHAT_EVENTS.CREATE_CHAT) {
            this.dialogRef.close(payload.data);
            this.isProcessing = false;
          }
        },
        error: (error) => {
          this.toastr.error('Error creating channel');
        },
      });
    }
  }

  search(term: string) {
    term = term.toLowerCase();
    this.members = this.membersDB.map((member) => {
      let { FirstName, LastName, Email } = member;
      FirstName = FirstName ?? '';
      LastName = LastName ?? '';
      Email = Email ?? '';
      const name = `${FirstName.toLowerCase().trim()} ${LastName.toLowerCase().trim()}`;
      member.disabled = !(
        name.includes(term.toLowerCase()) ||
        Email.toLowerCase().includes(term.toLowerCase())
      );

      return member;
    });
  }

  getMemberName({ FirstName, LastName, Email }: TeamMemberModel) {
    FirstName = FirstName ?? '';
    LastName = LastName ?? '';
    const name =
      FirstName || LastName ? `${FirstName} ${LastName}` : Email ?? 'NA';
    return name;
  }
}
