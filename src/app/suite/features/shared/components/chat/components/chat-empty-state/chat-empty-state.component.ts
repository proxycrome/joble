import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-chat-empty-state',
  templateUrl: './chat-empty-state.component.html',
  styleUrls: ['./chat-empty-state.component.scss'],
})
export class ChatEmptyStateComponent implements OnInit {
  @Input() message = 'Your chats will show up here';
  @Input() iconWidth = 120;
  @Input() iconHeight = 90;
  @Input() icon = 'assets/images/chat-bubbles.gif';
  @Input() showAlert = false;
  @Input() fontSize = 14;

  ngOnInit(): void {}
}
