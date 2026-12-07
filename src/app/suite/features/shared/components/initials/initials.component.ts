import { Component, Input, SimpleChanges } from '@angular/core';

@Component({
  selector: 'initials-widget',
  templateUrl: './initials.component.html',
  styleUrls: ['./initials.component.scss']
})
export class InitialsComponent {
  @Input() fullname: string = "?";
  @Input() width: number = 40;
  @Input() height: number = 40;
  @Input() showTip = true;
  @Input() fontSize = 14;

  /**
   * @param tooltipShowDelay: Tooltip Show Delay time milliseconds defaulted to 200
   */
  @Input() tooltipShowDelay = 100;

  palette = ['purple', 'rebeccapurple', 'mediumvioletred', 'orangered',
    'forestgreen', 'darkslategrey', 'dodgerblue', 'blueviolet'];

  bgColor;
  math = Math;

  constructor() {
    this.bgColor = this.palette[this.math.floor(this.math.random() * (this.palette.length - 1))]
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['fullname'].currentValue) {
      this.fullname = changes['fullname'].currentValue      
    }
  }
}
