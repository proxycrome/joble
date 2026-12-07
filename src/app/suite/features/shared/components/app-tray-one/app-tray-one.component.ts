import { Component } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-tray-one',
  templateUrl: './app-tray-one.component.html',
  styleUrls: ['./app-tray-one.component.scss']
})
export class AppTrayOneComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;
  
}
