import { Injectable } from '@angular/core';
import { FileDto } from '../../product-packages/features/chat/model/interfaces';

@Injectable({
  providedIn: 'root',
})
export class FileService {
  constructor() {}

  isVideo(file: FileDto) {
    return file.type.includes('video');
  }

  isAudio(file: FileDto) {
    return file.type.includes('audio');
  }

  isImage(file: FileDto) {
    return file.type.includes('image');
  }

  isPDF(file: FileDto) {
    return file.type.includes('pdf');
  }

  isVideoOrImage(file: FileDto) {
    return this.isVideo(file) || this.isImage(file);
  }
}
