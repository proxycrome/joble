import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Store } from '@ngrx/store';
import * as AIStore from '@store/ai-avatar.store';
import { Subject, takeUntil } from 'rxjs';
import {
  AiPhoneAgentQuickAction,
  AiPhoneAgentViews,
} from 'src/app/suite/features/shared/models/ai-agent';

const DefaultAiProfile = {
  username: 'Britney',
  profilePictureUrl: '',
};

@Component({
  selector: 'app-ai-phone-agent-quick-actions',
  templateUrl: './ai-phone-agent-quick-actions.component.html',
  styleUrls: ['./ai-phone-agent-quick-actions.component.scss'],
})
export class AiPhoneAgentQuickActionsComponent implements OnInit, OnDestroy {
  @Output() goBack = new EventEmitter<void>();
  @Output() select = new EventEmitter<AiPhoneAgentViews>();
  public aiProfile = DefaultAiProfile;
  public actions: AiPhoneAgentQuickAction[] = [
    { title: 'Make a Call', view: AiPhoneAgentViews.Call },
    { title: 'Automate Outreach', view: AiPhoneAgentViews.Automation },
    { title: 'History', view: AiPhoneAgentViews.History },
  ];
  private readonly unsubscriber = new Subject<void>();

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    this.store
      .select(AIStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        if (avatar) {
          this.aiProfile.profilePictureUrl =
            avatar.image_url ?? DefaultAiProfile.profilePictureUrl;
          this.aiProfile.username = avatar.name ?? DefaultAiProfile.username;
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  public onSelect(view: AiPhoneAgentViews): void {
    this.select.emit(view);
  }

  public onGoBack(): void {
    this.goBack.emit();
  }
}
