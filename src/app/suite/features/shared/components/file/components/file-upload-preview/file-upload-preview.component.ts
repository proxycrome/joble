import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FileDto } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { FileUtil } from 'src/app/utils/file.util';

@Component({
  selector: 'app-file-upload-preview',
  templateUrl: './file-upload-preview.component.html',
  styleUrls: ['./file-upload-preview.component.scss'],
})
export class FileUploadPreviewComponent {
  @Input() file!: FileDto;
  @Input() progress: number | null = 0;
  @Input() width: string = 'auto';
  @Input() bg: string = '#FFFFFF';
  @Input() blobUrl: string = '';
  @Output() removeFileFromList: EventEmitter<FileDto> = new EventEmitter();

  constructor(private dialog: MatDialog) {}

  ngOnInit() {}

  get isAudio() {
    return FileUtil.isAudio(this.file);
  }

  get isVideo() {
    return FileUtil.isVideo(this.file);
  }

  get isImage() {
    return FileUtil.isImage(this.file);
  }

  get isOther() {
    return !(this.isAudio || this.isVideo || this.isImage);
  }

  removeFile() {
    this.removeFileFromList.emit(this.file);
  }

  getFile(file: File): FileDto {
    return {
      filename: file.name,
      originalname: file.name,
      size: file.size,
      type: file.type,
      url: '',
    };
  }
}
