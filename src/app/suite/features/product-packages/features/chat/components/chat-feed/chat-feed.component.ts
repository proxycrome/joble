import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { ChatTopMenubarComponent } from '../chat-top-menubar/chat-top-menubar.component';
import { InviteExternalButtonComponent } from '../invite-external-button/invite-external-button.component';
import { ChatItemActivityComponent } from '../chat-item-activity/chat-item-activity.component';
import { ChatFeedDirectMessagesComponent } from '../chat-feed-direct-messages/chat-feed-direct-messages.component';
import { ChatFeedCirclesComponent } from '../chat-feed-circles/chat-feed-circles.component';
import { ChatFeedScheduledMessagesComponent } from '../chat-feed-scheduled-messages/chat-feed-scheduled-messages.component';
import { ChatAiFeedComponent } from '../chat-ai-feed/chat-ai-feed.component';
import { FavoriteContactFeedComponent } from '../favorite-contact-feed/favorite-contact-feed.component';
import { environment } from 'src/environments/environments';
import { MatDialog } from '@angular/material/dialog';
import { ConnectionRequestComponent } from '../connection-request/connection-request.component';
import { CreateChannelComponent } from 'src/app/suite/features/shared/components/chat/modals/create-channel/create-channel.component';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { ScheduleMessageService } from 'src/app/suite/features/shared/services/schedule-message.service';
import { ChatSearchbarComponent } from 'src/app/suite/features/shared/components/chat/components/chat-searchbar/chat-searchbar.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ChatTopMenubarComponent,
    InviteExternalButtonComponent,
    ChatItemActivityComponent,
    ChatFeedDirectMessagesComponent,
    ChatFeedCirclesComponent,
    ChatFeedScheduledMessagesComponent,
    ChatAiFeedComponent,
    FavoriteContactFeedComponent,
    ChatSearchbarComponent,
  ],
  selector: 'app-chat-feed',
  templateUrl: './chat-feed.component.html',
  styleUrls: ['./chat-feed.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ChatFeedComponent {
  public readonly iconAssets = environment.assetsIconsBaseUrl;
  isScrollable = false;

  constructor(
    private readonly dialog: MatDialog,
    private readonly scheduleMessageService: ScheduleMessageService
  ) {}

  onContacts() {
    this.dialog.open(ConnectionRequestComponent, { height: 'auto' });
  }

  onCreateCircle() {
    this.dialog.open(CreateChannelComponent, {
      height: 'auto',
      width: '500px',
    });
  }

  onScheduleMessage() {
    this.scheduleMessageService.openSchedule({});
  }

  toggleCollapse(element: HTMLElement) {
    const expanded =
      element.attributes.getNamedItem('aria-expanded')?.value === 'true';

    element.setAttribute('aria-expanded', `${!expanded}`);
  }

  search(term: string) {}

  checkScrollable(event: Event){
    const element = event.currentTarget as HTMLElement;
    this.isScrollable = element.scrollHeight > element.clientHeight
  }
}
