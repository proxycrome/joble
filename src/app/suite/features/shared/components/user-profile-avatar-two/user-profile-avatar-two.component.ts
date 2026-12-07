import { Component, Input, SimpleChanges } from '@angular/core';

@Component({
  selector: 'user-profile-avatar-two',
  templateUrl: './user-profile-avatar-two.component.html',
  styleUrls: ['./user-profile-avatar-two.component.scss']
})
export class UserProfileAvatarTwoComponent {
  @Input() height: number = 26;
  @Input() width: number = 26;
  @Input() imgUrl: any = '';
  @Input() name: any = '';
  @Input() padding: number = 3;
  @Input() showTip = true;
  @Input() fontSize = 14;
  @Input() badge!: number;
  /**
   * @param tooltipShowDelay: Tooltip Show Delay time milliseconds defaulted to 200
   */
  @Input() tooltipShowDelay = 100;

  dimensionStyle: string = '';

  constructor() {}

  ngOnChanges(changes: SimpleChanges) {
    if(changes['imgUrl']?.currentValue){
      this.imgUrl = changes['imgUrl']?.currentValue
    }
  }
}
