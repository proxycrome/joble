import { Component, OnDestroy, OnInit } from '@angular/core';
import { UiStateService } from '../../../shared/services/ui-state.service';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { Store } from '@ngrx/store';
import * as ChatActivityActions from '@store/chat-activity.store';

@Component({
  selector: 'app-jobchat',
  templateUrl: './jobchat.component.html',
  styleUrls: ['./jobchat.component.scss'],
})
export class JobchatComponent implements OnInit, OnDestroy {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  isShowRightBar = false;
  screenWidth!: number;
  showToggle!: boolean;
  toggleIconUrl: string = 'right-sidebar-arrow.png';
  openAside = false;
  unsubscriber = new Subject<void>();

  constructor(private uiService: UiStateService, private store: Store) {}

  ngOnInit(): void {
    this.uiService.isShowRightBar$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((res) => {
        this.isShowRightBar = res;
      });
    this.getScreenWidth();
    this.loadActivities();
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

  loadActivities() {
    this.store.dispatch(
      ChatActivityActions.fetchChatActivities({ page: 1, pageNumber: 20 })
    );
  }
}
