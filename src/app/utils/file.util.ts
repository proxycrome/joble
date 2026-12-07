import { FileDto } from '../suite/features/product-packages/features/chat/model/interfaces';

export class FileUtil {
  static isVideo(file: FileDto) {
    return file.type.includes('video');
  }

  static isAudio(file: FileDto | File) {
    return file.type.includes('audio');
  }

  static isImage(file: FileDto) {
    return file.type.includes('image');
  }

  static fileToBase64Url(file: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const url: any = ev.target?.result ?? '';
        resolve(url);
      };
      reader.onerror = (error) => {
        reject(error);
      };
      reader.readAsDataURL(file);
    });
  }

  static fileSizeFromByteToStr(size: number) {
    const kb = size / 1024;
    const mb = size / (1024 * 1024);
    const gb = size / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(0)}GB`;
    if (mb >= 1) return `${mb.toFixed(0)}MB`;
    if (kb >= 1) return `${kb.toFixed(0)}KB`;
    return `${size}B`;
  }

  static normalizeFilename(filename: string) {
    return filename
      ? filename.replace(/[-_]/g, ' ').replace(/\.[a-zA-Z0-9]+?$/, '')
      : '';
  }

  static getExtname(filename: string) {
    if (!filename) return '';
    const match = filename.match(/\.[a-zA-Z0-9]+?$/) ?? [''];
    return match[0].replace('.', '');
  }

  static textSize(text: string) {
    return new TextEncoder().encode(text).length;
  }

  static textSizeInFormattedStr(text: string) {
    return this.fileSizeFromByteToStr(this.textSize(text));
  }
}
