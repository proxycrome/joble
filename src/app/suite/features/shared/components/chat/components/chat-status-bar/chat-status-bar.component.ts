import { Component, Input } from '@angular/core';
import { Chat } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

@Component({
  selector: 'app-chat-status-bar',
  templateUrl: './chat-status-bar.component.html',
  styleUrls: ['./chat-status-bar.component.scss'],
})
export class ChatStatusBarComponent {
  @Input() chat!: Chat;
}
