import { Component, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from '../../../../../shared/components/avatar/avatar.module';
import { SvgIconComponent } from '../../../../../shared/components/svg-icon/svg-icon.component';
import { Router } from '@angular/router';
import { SharedModule } from 'src/app/suite/features/shared/shared.module';
import { PpComponentsModule } from '../../../pp-components/pp-components.module';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { AiAgentBritneyModule } from './ai-agent-britney.module';

@Component({
  selector: 'app-ai-agent-britney',
  standalone: true,
  imports: [
    CommonModule,
    AvatarModule,
    SvgIconComponent,
    SharedModule,
    PpComponentsModule,
    AiAgentBritneyModule,
  ],
  templateUrl: './ai-agent-britney.component.html',
  styleUrls: ['./ai-agent-britney.component.scss'],
})
export class AiAgentBritneyComponent {
  public isRightSibebarOpen = false;
  constructor(
    private aiOnboardingService: AiOnboardingService,
    private uiService: UiStateService,
    private router: Router
  ) {
    this.uiService.rightSidebar.subscribe((opened) => {
      this.isRightSibebarOpen = opened;
    });
  }

  backToDashboard() {
    this.router.navigate(['/']);
  }

  openSettings() {
    this.aiOnboardingService.changeStep(2);
  }
}
