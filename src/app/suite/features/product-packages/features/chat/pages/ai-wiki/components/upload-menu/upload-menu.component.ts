import {
  Component,
  EventEmitter,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { environment } from 'src/environments/environments';
import { UploadModes } from '../../../../model/interfaces';

@Component({
  selector: 'app-upload-menu',
  templateUrl: './upload-menu.component.html',
  styleUrls: ['./upload-menu.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class UploadMenuComponent {
  @Output() select = new EventEmitter<any>();
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  iconAssets = environment.assetsIconsBaseUrl;
  options = [
    {
      name: 'Upload Document',
      icon: `${this.iconAssets}document-upload-dark.svg`,
      mode: UploadModes.File,
    },
    {
      name: 'Import via link URL',
      icon: `${this.iconAssets}link-dark.svg`,
      mode: UploadModes.Link,
    },
  ];

  onSelect({ mode }: any) {
    this.select.emit(mode);
  }
}
