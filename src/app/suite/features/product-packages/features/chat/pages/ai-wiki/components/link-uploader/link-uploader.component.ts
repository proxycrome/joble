import { Component, ViewEncapsulation } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-link-uploader',
  templateUrl: './link-uploader.component.html',
  styleUrls: ['./link-uploader.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class LinkUploaderComponent {
  iconAssets = environment.assetsIconsBaseUrl;
  imageAssets = environment.assetsImagesBaseUrl;
}
