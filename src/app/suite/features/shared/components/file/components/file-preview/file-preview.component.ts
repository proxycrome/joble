import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FileViewerComponent } from '../file-viewer/file-viewer.component';
import { environment } from 'src/environments/environments';
import { CustomFile } from '../../../text-editor/components/editor/editor.component';
// import { FileDto } from 'src/app/suite/features/product-packages/features/job-chat/model/message';
import { FileUtil } from 'src/app/utils/file.util';
import { FileDto } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

@Component({
  selector: 'app-file-preview-v2',
  templateUrl: './file-preview.component.html',
  styleUrls: ['./file-preview.component.css'],
})
export class FilePreviewComponent implements OnInit {
  @Input() file!: CustomFile | FileDto;
  @Input() progress: number | null = 0;
  @Input() width: string = 'auto';
  @Input() bg: string = '#FFFFFF';
  @Input() blobUrl: string = '';
  @Output() removeFileFromList: EventEmitter<CustomFile | FileDto> =
    new EventEmitter();
  fileApi = environment.chatApi + 'file/';
  filePreview: string | ArrayBuffer | null = null;
  fileType: string = '';
  fileName: string = '';
  audioURL = '';
  public iconAssets = environment.assetsIconsBaseUrl;
  constructor(private dialog: MatDialog) {}

  ngOnInit() {
    this.onFileSelected();

    if (this.isAudio) {
      const file = this.originalFile;
      if (file instanceof File || file instanceof Blob) {
        FileUtil.fileToBase64Url(file as File).then(
          (url) => (this.audioURL = url)
        );
      } else {
        this.audioURL = file.url;
      }
    }
  }

  get originalFile() {
    return 'file' in this.file ? this.file.file : (this.file as FileDto);
  }

  get isAudio() {
    return FileUtil.isAudio(this.originalFile as any);
  }

  get isVideo() {
    return FileUtil.isVideo(this.originalFile as any);
  }

  get isImage() {
    return FileUtil.isImage(this.originalFile as any);
  }

  get isOther() {
    return !(this.isAudio || this.isVideo || this.isImage);
  }

  get hasProgress() {
    return !!this.progress;
  }

  removeFile() {
    this.removeFileFromList.emit(this.file);
    this.filePreview = null;
  }

  onFileSelected() {
    if (this.originalFile) {
      const file = this.originalFile;
      if (file instanceof File || file instanceof Blob) {
        this.fileName = (file as any).name;
        this.filePreview = URL.createObjectURL(file);
      } else {
        this.fileName = file.originalname || file.filename;
        this.filePreview = file.url;
      }
    }
  }

  getFile(file: File | FileDto): FileDto {
    if (file instanceof File || file instanceof Blob) {
      return {
        filename: (file as any).name,
        originalname: (file as any).name,
        size: file.size,
        type: file.type,
        url: '',
      };
    }
    return file;
  }
}
