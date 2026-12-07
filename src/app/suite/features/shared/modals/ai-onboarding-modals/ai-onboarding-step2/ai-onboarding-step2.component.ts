import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { AiOnboardingService } from '../../../services/ai-onboarding.service';
import { UiStateService } from '../../../services/ui-state.service';
import { Store } from '@ngrx/store';
import * as aiActions from '@store/ai-avatar.store';
import { Actions, ofType } from '@ngrx/effects';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import { Observable, Subject, Subscription, takeUntil, tap } from 'rxjs';

@Component({
  selector: 'app-ai-onboarding-step2',
  templateUrl: './ai-onboarding-step2.component.html',
  styleUrls: ['./ai-onboarding-step2.component.scss'],
})
export class AiOnboardingStep2Component implements OnInit {
  @Output() nextClicked = new EventEmitter<void>();
  @Output() skipClicked = new EventEmitter<void>();
  @Output() previousClicked = new EventEmitter<void>();
  avatarCharacter$!: AvatarCharacterModel;
  private unsubscribe: Subject<void> = new Subject();

  aiName!: any;
  isNameEmpty: boolean = false;

  constructor(
    private aiOnboardingService: AiOnboardingService,
    private ui: UiStateService,
    private store$: Store,
    private actions$: Actions
  ) {
    this.store$
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((avatar: any) => {
        this.avatarCharacter$ = avatar;
        this.aiName = this.avatarCharacter$?.name;
      });
  }

  ngOnInit() {
    // this.getAvatarCharacter();
  }

  next(): void {
    this.aiOnboardingService.saveAiName(this.aiName);
    this.nextClicked.emit();
  }

  previous(): void {
    this.previousClicked.emit();
  }

  skip(): void {
    this.skipClicked.emit();
    this.ui.changeIsFloatingChartOpen(false);
  }

  getAvatarCharacter() {
    this.store$.dispatch(aiActions.fetchAvatarCharacter());
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }
}
