import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IAvatar } from '../stacked-avatars/stacked-avatars.component';

@Component({
  selector: 'stacked-avatars-two',
  templateUrl: './stacked-avatars-two.component.html',
  styleUrls: ['./stacked-avatars-two.component.scss']
})
export class StackedAvatarsTwoComponent {
  @Input() imagesAndIds: IAvatar[] = [];
  @Input() height: number = 26;
  @Input() width: number = 26;
  @Input() padding: number = 3;
  @Input() fontSize: number = 16;

  @Input() extasHidden = 3;

  @Output() exportIdOnClick = new EventEmitter();
}
