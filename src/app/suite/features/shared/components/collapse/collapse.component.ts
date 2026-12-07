import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  animate,
  AUTO_STYLE,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { NgIf, NgTemplateOutlet } from '@angular/common';

const DEFAULT_DURATION = 300;

@Component({
  selector: 'app-collapse',
  standalone: true,
  imports: [NgIf, NgTemplateOutlet],
  templateUrl: './collapse.component.html',
  styleUrls: ['./collapse.component.scss'],
  animations: [
    trigger('collapse', [
      state('true', style({ height: AUTO_STYLE, visibility: AUTO_STYLE })),
      state('false', style({ height: '0', visibility: 'hidden' })),
      transition('true => false', animate(DEFAULT_DURATION + 'ms ease-in')),
      transition('false => true', animate(DEFAULT_DURATION + 'ms ease-out')),
    ]),
  ],
})
export class CollapseComponent {
  @Input() public isCollapsed = true;
  @Input() public headerPosition: 'before' | 'after' = 'before';
  @Output() public collapseChanged = new EventEmitter<boolean>();
  public collapseTimeout: any;

  public toggle(event: Event): void {
    const element: HTMLElement | null = event.target as any;
    if (element) {
      const canToggleCollapse = (
        element.dataset['collapse'] ?? ''
      ).toLowerCase();
      if (canToggleCollapse === 'no' || canToggleCollapse === 'false') {
        return;
      }
    }

    this.isCollapsed = !this.isCollapsed;

    if (!this.isCollapsed) {
      if (this.collapseTimeout) clearTimeout(this.collapseTimeout);
      this.collapseTimeout = setTimeout(() => {
        this.collapseChanged.emit(this.isCollapsed);
        this.collapseTimeout = null;
      }, 300);
      return;
    }
    this.collapseChanged.emit(this.isCollapsed);
  }
}
