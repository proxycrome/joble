import { Component } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent {
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imagesBaseUrl = environment.assetsImagesBaseUrl;
}
