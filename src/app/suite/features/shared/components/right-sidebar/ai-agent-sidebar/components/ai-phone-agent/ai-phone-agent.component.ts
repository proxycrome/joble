import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AiPhoneAgentViews } from 'src/app/suite/features/shared/models/ai-agent';
import { CallSession } from 'src/app/suite/features/shared/models/telephony';
import { PhoneHubSessionService } from 'src/app/suite/features/shared/services/phone-hub-session.service';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';

@Component({
  selector: 'app-ai-phone-agent',
  templateUrl: './ai-phone-agent.component.html',
  styleUrls: ['./ai-phone-agent.component.scss'],
})
export class AiPhoneAgentComponent implements OnInit, OnDestroy {
  @Input() public view = AiPhoneAgentViews.Main;
  public AiPhoneAgentViews = AiPhoneAgentViews;
  public session: CallSession | null = null;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private readonly router: Router,
    private readonly sessionService: PhoneHubSessionService,
    private readonly ui: UiStateService
  ) {}

  ngOnInit(): void {
    this.sessionService.session
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((session) => {
        this.session = session;
      });
  }

  ngOnDestroy(): void {
    if (this.session) {
      this.ui.minimiseAICall();
    }
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  setView(view: AiPhoneAgentViews) {
    if (view === AiPhoneAgentViews.History) {
      this.router.navigateByUrl('/suite/pkg/ai-agents/britney');
      return;
    }
    this.view = view;
  }

  backToMain() {
    this.setView(AiPhoneAgentViews.Main);
  }
}
