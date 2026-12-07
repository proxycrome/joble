import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Chat,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-typing-user',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './typing-user.component.html',
  styleUrls: ['./typing-user.component.scss'],
})
export class TypingUserComponent implements OnInit, OnDestroy {
  @Input() chat!: Chat;
  user!: ChatUser;
  unsubscriber = new Subject<void>();

  constructor(private chatSocketService: ChatSocketService) {}

  ngOnInit(): void {
    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get username() {
    const name = (this.chat.typingUser?.username ?? '').trim().split(' ')[0];
    return name ?? '';
  }
}
