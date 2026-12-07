import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { FileUtil } from 'src/app/utils/file.util';
import { AudioPlayerComponent } from '../../../audio-player/audio-player.component';
import { FileModule } from '../../file.module';

@Component({
  selector: 'app-file-preview-card',
  standalone: true,
  imports: [CommonModule, AudioPlayerComponent, FileModule],
  templateUrl: './file-preview-card.component.html',
  styleUrls: ['./file-preview-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilePreviewCardComponent {
  @Input({ required: true }) file!: File;
  @Input() showSize = true;
  @Input() showDownload = true;
  @Input() isDisabled = false;
  @Output() remove = new EventEmitter<File>();
  showPlayer = false;
  iconAssets = environment.assetsIconsBaseUrl;
  src: string = '';

  constructor() {}

  ngOnInit(): void {
    this.src = URL.createObjectURL(this.file);
  }

  ngOnDestroy(): void {}

  public get filename(): string {
    return FileUtil.normalizeFilename(this.file.name);
  }

  public get filesize(): string {
    return FileUtil.fileSizeFromByteToStr(this.file.size);
  }

  // downloadFile() {
  //   if (this.isDisabled) return;
  //   FileSaver.saveAs(this.file, this.file.name);
  // }

  // viewFile() {
  //   if (this.isDisabled) return;
  //   if (FileUtil.isAudio(this.file)) {
  //     this.showPlayer = true;
  //     return;
  //   }
  //   this.downloadFile();
  // }

  public deleteFile(): void {
    this.remove.emit(this.file);
  }
}
