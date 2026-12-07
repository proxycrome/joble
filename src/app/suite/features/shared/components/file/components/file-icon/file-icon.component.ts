import { Component, Input } from '@angular/core';
import { FileDto } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-file-icon',
  templateUrl: './file-icon.component.html',
  styleUrls: ['./file-icon.component.scss'],
})
export class FileIconComponent {
  @Input() file!: { filename: string };
  iconBaseUrl = environment.assetsIconsBaseUrl;
  icons = new Map([
    ['.mp4', 'video-file.png'],
    ['.mp3', 'mp3-file.png'],
    ['.wav', 'wav-file.png'],
    ['.pdf', 'file-pdf.svg'],
    ['.doc', 'file-doc.svg'],
    ['.docx', 'file-doc.svg'],
    ['.xlsx', 'file-xlsx.svg'],
    ['.xls', 'file-xlsx.svg'],
    ['.csv', 'file-csv.svg'],
    ['.jpeg', 'jpeg-file.png'],
    ['.jpg', 'jpeg-file.png'],
    ['.png', 'png-file.png'],
    ['.svg', 'svg-file.png'],
    ['.txt', 'txt-file.png'],
    ['.webm', 'webm-file.png'],
    ['.zip', 'file-zip.svg'],
  ]);

  get extname() {
    const match = this.file?.filename.match(/\.[a-zA-Z0-9]+?$/) || [''];
    return match[0];
  }

  get icon() {
    return `/${this.icons.get(this.extname) ?? 'default-file.png'}`;
  }
}
