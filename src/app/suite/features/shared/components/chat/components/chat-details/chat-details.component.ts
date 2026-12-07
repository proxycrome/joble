import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { environment } from 'src/environments/environments';
import { MatTabsModule } from '@angular/material/tabs';
import { ChatInfoComponent } from '../chat-info/chat-info.component';
import { ChatPinsComponent } from '../chat-pins/chat-pins.component';
import { ChatFilesComponent } from '../chat-files/chat-files.component';
import { Store } from '@ngrx/store';
import { removeFromSidebar } from '@store/chat-sidebar.store';
import { Chat } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { selectChatById } from '@store/chat';
import { ChatService } from '../../../../services/chat.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-chat-details',
  standalone: true,
  imports: [
    NgIf,
    MatTabsModule,
    ChatInfoComponent,
    ChatPinsComponent,
    ChatFilesComponent,
  ],
  templateUrl: './chat-details.component.html',
  styleUrls: ['./chat-details.component.scss'],
})
export class ChatDetailsComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) chatId!: string;
  public iconAssets = environment.assetsIconsBaseUrl;
  public selectedIndex = 0;
  public chat?: Chat;
  public isCircle = false;
  public isGroup = false;
  public isDM = false;
  public title = 'Circle';
  public loaded = false;
  private refresh$ = new BehaviorSubject<boolean>(true);
  private unsubscriber = new Subject<void>();

  constructor(private chatService: ChatService, private store: Store) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.refresh$.next(true);
  }

  ngOnInit(): void {
    this.refresh$.pipe(takeUntil(this.unsubscriber)).subscribe(() => {
      console.log('refreshing...');
      this.loaded = false;
      this.chat = undefined;
      this.store
        .select(selectChatById(this.chatId))
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((chat) => {
          if (chat) {
            this.isCircle = this.chatService.isCircle(chat);
            this.isGroup = this.chatService.isGroupDM(chat);
            this.isDM = this.chatService.isDM(chat);
            if (this.isCircle) this.title = 'Circle';
            if (this.isGroup) this.title = 'Group';
            if (this.isDM) this.title = 'Chat';
          }
          this.chat = chat;
          setTimeout(() => {
            this.loaded = true;
          });
        });
    });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  close() {
    this.store.dispatch(removeFromSidebar({ id: this.chatId }));
  }
}
