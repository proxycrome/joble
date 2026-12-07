import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';

export interface IAvatar {
  image: string,
  id: string,
  name: string,
  extraText?: string,
  email?: string
}
@Component({
  selector: 'stacked-avatars',
  templateUrl: './stacked-avatars.component.html',
  styleUrls: ['./stacked-avatars.component.scss']
})
export class StackedAvatarsComponent {
  @Input() imagesAndIds: IAvatar[] = [];
  @Input() height: number = 26;
  @Input() width: number = 26;
  @Input() padding: number = 3;
  @Input() fontSize: number = 16;

  @Input() extasHidden = 3;

  @Output() exportIdOnClick = new EventEmitter();
  constructor() {
  }

  ngOnChanges(changes: SimpleChanges): void{
    if(changes['imagesAndIds'].currentValue){
      this.imagesAndIds = changes['imagesAndIds'].currentValue
    }
  }
}
