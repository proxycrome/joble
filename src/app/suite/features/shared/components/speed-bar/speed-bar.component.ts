import { Component, Input } from '@angular/core';
import { SpeedAndStamina } from "src/app/suite/features/shared/models/others/speed-stamina";

@Component({
  selector: 'app-speed-bar',
  templateUrl: './speed-bar.component.html',
  styleUrls: ['./speed-bar.component.scss']
})
export class SpeedBarComponent {
  @Input()speedbars!: SpeedAndStamina[];

  animals: any = [
    {link: 'turtle.png'},
    {link: 'snail.png'},
    {link: 'rabbit.png'},
    {link: 'fox.png'},
    {link: 'cheetah.png'},
  ]
}
