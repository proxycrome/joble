import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { PpComponentsModule } from '../pp-components/pp-components.module';
import { UiStateService } from '../../../shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-ai-agents',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SharedModule, PpComponentsModule],
  templateUrl: './ai-agents.component.html',
  styleUrls: ['./ai-agents.component.scss'],
})
export class AiAgentsComponent implements OnInit, OnDestroy {
  public openAside = false;
  public isShowRightBar = false;
  public screenWidth!: number;
  public showToggle = false;
  public toggleIconUrl = '';
  public iconAssets = environment.assetsIconsBaseUrl;
  public unsubscriber = new Subject<void>();

  constructor(private readonly uiService: UiStateService) {}

  ngOnInit(): void {
    this.uiService.isShowRightBar$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((res) => {
        this.isShowRightBar = res;
      });
    this.getScreenWidth();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  getMousePosition(event: any) {
    const sizeToShowIcon = this.screenWidth - 40;
    if (event.x > sizeToShowIcon) {
      this.showToggle = true;
    } else {
      this.showToggle = false;
    }
  }

  getScreenWidth() {
    this.screenWidth = window.innerWidth;
  }

  toggleIcon() {
    this.uiService.changeIsShowRightBar(true);
  }

  changeImageUrl() {
    this.toggleIconUrl = 'direction-left.png';
  }

  resetImageUrl() {
    this.toggleIconUrl = 'right-sidebar-arrow.png';
  }
}
