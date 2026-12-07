import { Component, Input } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'skill-match-card',
  templateUrl: './skill-match-card.component.html',
  styleUrls: ['./skill-match-card.component.scss']
})
export class SkillMatchCardComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;

  @Input() match: any;
}
