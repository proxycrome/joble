import { Component, Input } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-page-loading',
  templateUrl: './page-loading.component.html',
  styleUrls: ['./page-loading.component.scss'],
  standalone: true,
  imports: [],
})
export class PageLoadingComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Input() public logo: string = 'logos/jobpro.png';
  @Input() public text: string = 'Loading..., Please wait';
}
