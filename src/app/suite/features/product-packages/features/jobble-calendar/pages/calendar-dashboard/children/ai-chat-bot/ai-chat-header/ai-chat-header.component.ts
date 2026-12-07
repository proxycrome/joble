import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from 'src/environments/environments';
import { Subject, Subscription, Observable, takeUntil, tap } from 'rxjs';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as aiActions from '@store/ai-avatar.store';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { SchedulerSettingComponent } from 'src/app/suite/features/shared/components/scheduler-setting/scheduler-setting.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import * as ScheduleActions from '@store/schedule.store';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';

@Component({
  selector: 'app-ai-chat-header',
  templateUrl: './ai-chat-header.component.html',
  styleUrls: ['./ai-chat-header.component.scss'],
})
export class AiChatHeaderComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  @Output() fieldValue = new EventEmitter();
  @Output() isTyping = new EventEmitter();
  @Input() typingStatus!: boolean;

  avatarCharacter!: AvatarCharacterModel | null;
  private unsubscribe: Subject<void> = new Subject();
  button = 'voice';

  openVoiceChat() {
    this.button = 'voice';
    this.fieldValue.emit(this.button);
  }

  openHistoryChat() {
    this.button = 'history';
    this.fieldValue.emit(this.button);
  }

  closeChat() {
    this.button = '';
    this.fieldValue.emit(this.button);
    this.isTyping.emit(!this.typingStatus);
  }

  closeVoiceChat() {
    this.button = 'cancel';
    this.fieldValue.emit(this.button);
  }

  constructor(
    private store$: Store,
    private aiOnboardingService: AiOnboardingService,
    private actions$: Actions,
    private dialog: MatDialog,
  ) {
    this.store$.select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe)).subscribe((avatar: any) => {
        this.avatarCharacter = avatar
      }
    )
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }

  createSchedule() {
    this.aiOnboardingService.changeCustomizationStep(3);
    this.aiOnboardingService.changeStep(3);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next()
    this.unsubscribe.complete();
  }
}
