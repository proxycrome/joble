import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  selector: 'app-chat-feed-empty',
  templateUrl: './chat-feed-empty.component.html',
  styleUrls: ['./chat-feed-empty.component.scss'],
})
export class ChatFeedEmptyComponent {
  @Input() text = '';
  @Input() actionText = '';
  @Input() icon = '';
  @Output() add = new EventEmitter<void>();

  onAdd() {
    this.add.emit();
  }
}
