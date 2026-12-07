import {
  AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import 'emoji-picker-element';
import { EmojiClickEventDetail } from 'emoji-picker-element/shared';

@Component({
  selector: 'app-emoji-picker',
  standalone: true,
  imports: [CommonModule, MatMenuModule],
  templateUrl: './emoji-picker.component.html',
  styleUrls: ['./emoji-picker.component.scss'],
  encapsulation: ViewEncapsulation.None,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class EmojiPickerComponent implements AfterViewInit {
  @Input() disableSelectClose = false;
  @Output() select = new EventEmitter<EmojiClickEventDetail>();
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;

  constructor() {}

  ngAfterViewInit(): void {
    this.menuTrigger.menuOpened.subscribe(() => {
      const picker = document.querySelector('emoji-picker');

      picker?.addEventListener('emoji-click', (event) => {
        console.log(event);
        if (event) {
          this.select.emit(event.detail);
          if (!this.disableSelectClose) {
            this.menuTrigger.closeMenu();
          }
        }
      });
    });
  }

  // onSelect(event: EmojiEvent) {
  //   this.select.emit(event);
  //   if (!this.disableSelectClose) {
  //     this.menuTrigger.closeMenu();
  //   }
  // }

  toggle() {
    this.menuTrigger.toggleMenu();
  }

  onClick(event: Event) {
    event.stopPropagation();
    event.preventDefault();
  }
}
