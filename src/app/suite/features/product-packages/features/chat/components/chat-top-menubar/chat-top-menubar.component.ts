import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';
import { IdService } from 'src/app/suite/features/shared/services/id.service';

@Component({
  standalone: true,
  imports: [CommonModule, AvatarModule],
  selector: 'app-chat-top-menubar',
  templateUrl: './chat-top-menubar.component.html',
  styleUrls: ['./chat-top-menubar.component.scss'],
})
export class ChatTopMenubarComponent {
  constructor(
    private aiOnboardingService: AiOnboardingService,
    private idService: IdService,
    private router: Router
  ) {}

  viewPinnedMessages() {
    this.router.navigateByUrl(`${CHAT_BASE_URL}/pinned-messages`);
  }

  openProfileSetting() {
    this.aiOnboardingService.changeStep(2);
  }

  viewJobIDSettings() {
    this.idService.openId();
  }
}
