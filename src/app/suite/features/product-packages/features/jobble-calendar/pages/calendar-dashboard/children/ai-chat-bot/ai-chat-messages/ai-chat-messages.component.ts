import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MeetingDetailsComponent } from '../../../../../modals/meeting-details/meeting-details.component';
import { 
  SchedulerAction, 
  SCHEDULER_ACTIONS, 
  SCHEDULER_EVENTS, 
  SchedulerActionMeeting,
  SchedulerActionTodo,
  SchedulerMessage,
} from 'src/app/suite/features/shared/models/ai-scheduler/scheduler';
import { Store } from '@ngrx/store';
import * as UserActions from '@store/user.store';
import * as aiActions from '@store/ai-avatar.store';
import { Observable, Subject, takeUntil } from 'rxjs';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as AuthActions from '@store/auth.store';
import { Actions, ofType } from '@ngrx/effects';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';

@Component({
  selector: 'app-ai-chat-messages',
  templateUrl: './ai-chat-messages.component.html',
  styleUrls: ['./ai-chat-messages.component.scss']
})
export class AiChatMessagesComponent {
  @Output() fieldValue = new EventEmitter();
  @Input() messages!: any;
  @ViewChild('chat') private el!: ElementRef;
  bot = 'Britney';
  
  SCHEDULER_EVENTS = SCHEDULER_EVENTS;
  SCHEDULER_ACTIONS = SCHEDULER_ACTIONS;
  unsubscribe$ = new Subject<void>();
  avatarCharacter!: AvatarCharacterModel | null;
  tenant: any;
  tenants$!: any;

  constructor(
    private store: Store,
    private actions$: Actions,
    public chatFormatService: ChatFormatService,
  ){
    this.initTenantUsers();

    this.store
      .select(UserActions.getUserDetail)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(
        (user) => {
          this.tenants$ = user
        }
      )
    // this.tenants$ = this.actions$.pipe(
    //   ofType(UserActions.getTenantUsersSuccess)
    // );
    
    this.store.select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe$)).subscribe((avatar: any) => {
        this.avatarCharacter = avatar
      }
    )
  }

  ngAfterViewInit(){
    this.scrollDown();
  }
  
  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((user) => {
        this.tenant = user?.userProfile;
      });
  }

  scrollDown(){
    var container = this.el.nativeElement;
    container.scrollTop = container.scrollHeight;
  }

  getInput(action: SchedulerAction): any {
    switch (action.toolUse.name) {
      case SCHEDULER_ACTIONS.CREATE_MEETING:
        return action.toolUse.input as SchedulerActionMeeting;
      case SCHEDULER_ACTIONS.CREATE_TODO:
        return action.toolUse.input as SchedulerActionTodo;
    }
  }

  trackBy(index: number) {
    return index;
  }
}
