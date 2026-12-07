import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { Chat, ChatMessage, FileDto } from '../../model/interfaces';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { selectChatById } from '@store/chat/chat.selector';
import { ActivatedRoute, Router } from '@angular/router';
import { selectMessageById } from '@store/chat-message/chat-message.selector';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';

@Component({
  selector: 'app-gallery',
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss'],
})
export class GalleryComponent implements OnInit {
  public chatId = '';
  public chat?: Chat;
  constructor(
    private readonly activatedRoute: ActivatedRoute,
    private readonly router: Router,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.chatId = this.activatedRoute.snapshot.params['id'];
    this.store.select(selectChatById(this.chatId)).subscribe((chat) => {
      this.chat = chat;
    });
  }

  onGoBack() {
    this.router.navigateByUrl(`${CHAT_BASE_URL}/${this.chatId}`);
  }
}
