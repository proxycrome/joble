import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColorUtil } from 'src/app/utils/color.util';

@Component({
  selector: 'app-bounce-loading',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bounce-loading.component.html',
  styleUrls: ['./bounce-loading.component.scss'],
})
export class BounceLoadingComponent {
  @Input() color = '#2b9ffe';

  constructor() {}

  get darkColor() {
    return ColorUtil.getDarkenedColor(this.color, 75);
  }
}
