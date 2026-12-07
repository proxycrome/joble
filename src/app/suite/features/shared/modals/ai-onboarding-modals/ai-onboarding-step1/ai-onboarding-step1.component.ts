import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { UiStateService } from '../../../services/ui-state.service';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as aiActions from '@store/ai-avatar.store';
import { Observable, Subject, Subscription, takeUntil, tap } from 'rxjs';


@Component({
  selector: 'app-ai-onboarding-step1',
  templateUrl: './ai-onboarding-step1.component.html',
  styleUrls: ['./ai-onboarding-step1.component.scss']
})
export class AiOnboardingStep1Component implements OnInit {
  @Output() nextClicked = new EventEmitter<void>();
  @Output() skipClicked = new EventEmitter<void>();
  avatarCharacter!: AvatarCharacterModel | null;
  private unsubscribe: Subject<void> = new Subject();

  constructor(
    private ui: UiStateService,
    private store$: Store,
  ) {
    this.store$.select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe)).subscribe((avatar: any) => {
        this.avatarCharacter = avatar
      }
    )
   }

  ngOnInit() {

  }

  next(): void {
    this.nextClicked.emit();
  }

  skip(): void {
    this.skipClicked.emit();
    this.ui.changeIsFloatingChartOpen(false);
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }

}
