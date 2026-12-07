import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from '../avatar/avatar.module';
import { AiSophiaAvatarComponent } from '../avatar/ai-jane-avatar/ai-sophia-avatar.component';
import { Router } from '@angular/router';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

@Component({
  selector: 'app-ai-sidebar-menu',
  standalone: true,
  imports: [
    CommonModule,
    AvatarModule,
    AiSophiaAvatarComponent,
    SvgIconComponent,
  ],
  templateUrl: './ai-sidebar-menu.component.html',
  styleUrls: ['./ai-sidebar-menu.component.scss'],
})
export class AiSidebarMenuComponent {
  constructor(private readonly router: Router) {}

  goto(agent: string) {
    this.router.navigateByUrl(`/suite/pkg/ai-agents/${agent}`);
  }
}
