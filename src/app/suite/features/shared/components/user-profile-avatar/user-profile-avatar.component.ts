import { Component, Input, SimpleChanges } from '@angular/core';
import { getRandomColor } from '../../helpers/functions.helpers';

@Component({
  selector: 'user-profile-avatar',
  templateUrl: './user-profile-avatar.component.html',
  styleUrls: ['./user-profile-avatar.component.scss']
})
export class UserProfileAvatarComponent {
  @Input() height: number = 26;
  @Input() width: number = 26;
  @Input() imgUrl: string = 'assets/images/avatar-2.jpg';
  @Input() name: string = '';
  @Input() padding: number = 3;
  @Input() showTip = true;
  @Input() color = getRandomColor(1);
  /**
   * @param tooltipShowDelay: Tooltip Show Delay time milliseconds defaulted to 200
   */
  @Input() tooltipShowDelay = 100;

  dimensionStyle: string = '';

  ngOnChanges(changes: SimpleChanges): void{
    if(changes['imgUrl']?.currentValue){
      this.imgUrl = changes['imgUrl']?.currentValue
    }
    if(changes['name']?.currentValue){
      this.name = changes['name']?.currentValue
    }
  }

  getInitial(name: string){
    if(name){
      let names = name.split(' ')
      return `${names[0]?.slice(0, 1)}${names[1]?.slice(0, 1)}`
    }else return ''
  }
}
