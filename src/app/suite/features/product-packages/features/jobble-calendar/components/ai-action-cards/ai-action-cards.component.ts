import { Component, Input } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-ai-action-cards',
  templateUrl: './ai-action-cards.component.html',
  styleUrls: ['./ai-action-cards.component.scss']
})
export class AiActionCardsComponent {
  @Input() action: any;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
}
