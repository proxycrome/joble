import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { FileDto } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { FileViewerComponent } from '../file-viewer/file-viewer.component';
import { MatDialog } from '@angular/material/dialog';
import { FileUtil } from 'src/app/utils/file.util';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-file-card',
  templateUrl: './file-card.component.html',
  styleUrls: ['./file-card.component.scss'],
})
export class FileCardComponent implements OnInit, OnDestroy {
  @Input() file!: FileDto;
  @Input() showSize = true;
  @Input() showDownload = true;
  @Input() isDisabled = false;
  @Output() view = new EventEmitter<FileDto>();
  showPlayer = false;
  iconAssets = environment.assetsIconsBaseUrl;

  constructor(
    private chatSocketService: ChatSocketService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {}

  get filename() {
    return FileUtil.normalizeFilename(this.file?.originalname);
  }

  get filesize() {
    return FileUtil.fileSizeFromByteToStr(this.file?.size);
  }

  downloadFile() {
    if (this.isDisabled) return;
    this.chatSocketService.downloadFile(this.file);
  }

  viewFile() {
    if (this.isDisabled) return;
    if (FileUtil.isImage(this.file) || FileUtil.isVideo(this.file)) {
      this.dialog.open(FileViewerComponent, {
        data: {
          files: [this.file],
          selectedIndex: 0,
        },
        disableClose: true,
      });
      return;
    }

    if (FileUtil.isAudio(this.file)) {
      this.showPlayer = true;
      return;
    }

    this.downloadFile();
  }
}
