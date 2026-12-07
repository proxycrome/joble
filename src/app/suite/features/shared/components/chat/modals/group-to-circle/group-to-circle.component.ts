import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import * as TeamMemberStore from '@store/team-member.store';
import { Subject, takeUntil } from 'rxjs';
import {
  Chat,
  CHAT_EVENTS,
  ChatPayload,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { MatDialogRef } from '@angular/material/dialog';
import { TeamMemberModel } from '../../../../models/team/team-member.model';

@Component({
  selector: 'app-group-to-circle',
  templateUrl: './group-to-circle.component.html',
  styleUrls: ['./group-to-circle.component.scss'],
})
export class GroupToCircleComponent implements OnInit, OnDestroy {
  processing = false;
  form = new FormGroup({
    name: new FormControl('', [Validators.required]),
    members: new FormControl(),
    isPublic: new FormControl(false),
  });
  validators = [Validators.required];
  members: any[] = [];
  unsubscriber = new Subject<void>();

  constructor(
    @Inject(DIALOG_DATA)
    public data: {
      chat: Chat;
    },
    private dialogRef: MatDialogRef<GroupToCircleComponent>,
    private store: Store,
    private chatSocketService: ChatSocketService
  ) {}

  ngOnInit() {
    this.store

      .select(TeamMemberStore.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members: any) => {
        members = members.filter(
          (member: TeamMemberModel) =>
            !this.data.chat.jobProUserIds?.find((id) => id === member.Id)
        );
        this.members = JSON.parse(JSON.stringify(members));
      });
    this.store.dispatch(TeamMemberStore.fetchTeamMembers({}));
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get fc() {
    return this.form.controls;
  }

  setName(name: string) {
    this.form.patchValue({ name });
  }

  setPrivacy(value: boolean) {
    this.form.patchValue({ isPublic: value });
  }

  onSelection(event: any) {}

  search(term: string) {
    term = term.toLowerCase();
    this.members.forEach((member) => {
      const name = `${member.FirstName.toLowerCase().trim()} ${member.LastName.toLowerCase().trim()}`;
      member.disabled = !(
        name.includes(term.toLowerCase()) ||
        member.Email.toLowerCase().includes(term.toLowerCase())
      );

      return member;
    });
  }

  submit() {
    if (this.form.invalid) {
      return this.form.markAllAsTouched();
    }

    const formData = this.form.value;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.CHANGE_GROUP_TO_CIRCLE,
      data: {
        name: formData.name,
        chatId: this.data.chat.id,
        isPrivate: !formData.isPublic,
        newMembersJobProIds: formData.members.map((d: TeamMemberModel) => d.Id),
      },
    };

    this.processing = true;
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((response) => {
      if (
        response.error &&
        response.event === CHAT_EVENTS.CHANGE_GROUP_TO_CIRCLE
      ) {
        this.processing = false;
        return;
      }

      if (response.event === CHAT_EVENTS.CHANGE_GROUP_TO_CIRCLE) {
        this.dialogRef.close();
        this.processing = false;
      }
    });
  }
}
