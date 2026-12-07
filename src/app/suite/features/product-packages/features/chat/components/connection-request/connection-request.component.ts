import { Component, OnInit, Optional, Signal, ViewChild } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
// import { ChatTeamMembers } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { MatSelectionList } from '@angular/material/list';
import { ChatSocketService } from '../../services/chat.socket.service';
import {
  CHAT_EVENTS,
  CHAT_TYPE,
  ChatPayload,
  ChatUser,
  CreateChat,
} from '../../model/interfaces';
import { ToastrService } from 'ngx-toastr';
import { Store } from '@ngrx/store';
import * as TeamMemberStore from '@store/team-member.store';
import { environment } from 'src/environments/environments';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { SliderModule } from 'src/app/suite/features/shared/components/slider/slider.module';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { selectCurrentUser } from '@store/auth.store';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    AvatarModule,
    FormElementsModule,
    SliderModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatProgressSpinnerModule,
  ],
  selector: 'app-connection-request',
  templateUrl: './connection-request.component.html',
  styleUrls: ['./connection-request.component.scss'],
})
export class ConnectionRequestComponent implements OnInit {
  users: any = [];
  user!: ChatUser;
  teamMembers: TeamMemberModel[] = [];
  memberDB: TeamMemberModel[] = [];
  selected: { [x: string]: TeamMemberModel } = {};
  isProcessing = false;
  loadingTeamMembers = false;
  @ViewChild('members') selectionList!: MatSelectionList;
  jobProUserIds: string[] = [];
  emails: string[] = [];
  usernames: string[] = [];
  imageAssets = environment.assetsImagesBaseUrl;
  iconBase = environment.assetsIconsBaseUrl;
  filterOptions = ['individual', 'role', 'phone'];
  selectedFilter = this.filterOptions[0];
  searchTerm = '';
  currentUser: Signal<UserModel | null | undefined>;

  constructor(
    @Optional() private dialogRef: MatDialogRef<ConnectionRequestComponent>,
    private chatSocketService: ChatSocketService,
    private toastr: ToastrService,
    private store: Store,
    private router: Router
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  ngOnInit() {
    this.store.select(selectChatUser).subscribe((user) => {
      this.user = user!;
    });

    this.store
      .select(TeamMemberStore.selectAllTeamMembers)
      .subscribe((members: any) => {
        // members = members.filter(
        //   (d: ChatTeamMembers) => d.Id !== this.user?.jobProUserId
        // );
        this.teamMembers = members;
        this.memberDB = members;
      });
  }

  addRemoveMember(member: TeamMemberModel) {
    if (this.selected[member.Id]) {
      delete this.selected[member.Id];
    } else {
      this.selected[member.Id] = member;
    }
  }

  get selectedMembers() {
    return Object.values(this.selected);
  }

  close() {
    this.store.dispatch(TeamMemberStore.fetchTeamMembers({}));
    this.dialogRef.close();
  }

  searchMembers(param: string) {
    this.searchTerm = param;
    if (param !== '') {
      this.teamMembers = this.memberDB.filter(
        ({ FirstName, LastName, Email, PhoneNumber }) => {
          const firstName = (FirstName ?? '').toLowerCase();
          const lastName = (LastName ?? '').toLowerCase();
          const fullName = `${firstName} ${lastName}`;
          const term = param.toLowerCase();
          const phone = (PhoneNumber ?? '').toLowerCase();

          return (
            firstName.includes(term) ||
            lastName.includes(term) ||
            fullName.includes(term) ||
            phone.includes(term)
          );
        }
      );
    } else {
      this.teamMembers = this.memberDB;
    }
  }

  sendRequest() {
    if (this.isProcessing) return;

    if (this.selectedMembers.length === 0) {
      this.toastr.warning('You must select at least one contact');
      return;
    }

    this.isProcessing = true;
    const jobProUserIds = this.selectedMembers.map((d) => d.Id);
    const emails = this.selectedMembers.map((d) => d.Email);
    const name = this.selectedMembers
      .map((d) => `${d.FirstName.trim()}`)
      .join(',');

    const chat: CreateChat = {
      jobProUserIds,
      createdBy: this.user.id!,
      description: 'private chat',
      chatType: CHAT_TYPE.DM,
      isPrivate: true,
      tenantId: this.currentUser()?.userCompany.TenantId!, //this.user.tenantId[0],
      emails,
      name,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.CREATE_CHAT,
      data: chat,
    };

    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((response) => {
      if (response.event === CHAT_EVENTS.CREATE_CHAT) {
        if (response.data && !response.error) {
          this.router.navigateByUrl(`${CHAT_BASE_URL}`).then(() => {
            this.router.navigateByUrl(`${CHAT_BASE_URL}/${response.data.id}`);
          });
          this.close();
        } else {
          this.toastr.warning('Sorry we were unable to start the chat');
        }
      }
    });
  }

  filter(option: string) {
    this.selectedFilter = option;
    switch (option) {
      case 'individual':
        this.memberDB.sort((a, b) => {
          const aFirstName = a.FirstName ?? '';
          const bFirstName = b.FirstName ?? '';
          return aFirstName.localeCompare(bFirstName);
        });
        break;
      case 'role':
        this.memberDB.sort((a, b) => {
          const aRole = (a.Designation ?? '').trim();
          const bRole = (b.Designation ?? '').trim();

          return aRole ? (bRole ? aRole.localeCompare(bRole) : -1) : 1;
        });
        break;
      case 'phone':
        this.memberDB.sort((a, b) => {
          const aPhone = a.PhoneNumber ?? '';
          const bPhone = b.PhoneNumber ?? '';
          return aPhone.localeCompare(bPhone);
        });
        break;
    }
    this.searchMembers(this.searchTerm);
  }
}
