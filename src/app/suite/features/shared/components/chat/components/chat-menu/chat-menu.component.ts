import { NgIf, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-chat-menu',
  templateUrl: './chat-menu.component.html',
  styleUrls: ['./chat-menu.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [MatTooltipModule, MatMenuModule, NgIf, NgTemplateOutlet],
})
export class ChatMenuComponent implements OnInit {
  @Input() showRemove = true;
  @Input() showReply = true;
  @Input() showReact = true;
  @Input() showPin = true;
  @Input() showEdit = true;
  @Input() useTrigger = true;
  @Output() reply = new EventEmitter<void>();
  @Output() remove = new EventEmitter<void>();
  @Output() pin = new EventEmitter<void>();
  @Output() react = new EventEmitter<void>();
  @Output() edit = new EventEmitter<void>();
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  isOpened = false;

  constructor() {}

  ngOnInit(): void {}

  onReply() {
    this.reply.emit();
  }

  onReact() {
    this.react.emit();
  }

  onPin() {
    this.pin.emit();
  }

  onRemove() {
    this.remove.emit();
  }

  onEdit() {
    this.edit.emit();
  }
}
