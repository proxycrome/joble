import { Component } from '@angular/core';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { AiAgentBritneyCallDetailsModule } from './ai-agent-britney-call-details.module';
import { ActivatedRoute, Router } from '@angular/router';
import { DateFormatPipe } from 'src/app/suite/features/shared/pipes/date-format.pipe';

@Component({
  selector: 'app-ai-agent-britney-call-details',
  templateUrl: './ai-agent-britney-call-details.component.html',
  styleUrls: ['./ai-agent-britney-call-details.component.scss'],
  standalone: true,
  imports: [
    SvgIconComponent,
    AvatarModule,
    AiAgentBritneyCallDetailsModule,
    DateFormatPipe,
  ],
})
export class AiAgentBritneyCallDetailsComponent {
  public isRightSibebarOpen = false;

  constructor(
    private uiService: UiStateService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    this.uiService.rightSidebar.subscribe((opened) => {
      this.isRightSibebarOpen = opened;
    });
  }

  goBack() {
    this.router.navigate(['/suite/pkg/ai-agents/britney']);
  }
}
