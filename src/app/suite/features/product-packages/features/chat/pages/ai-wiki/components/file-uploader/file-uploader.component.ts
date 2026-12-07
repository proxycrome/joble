import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { environment } from 'src/environments/environments';
import acceptFile from 'attr-accept';
import { ToastrService } from 'ngx-toastr';
import { FileUtil } from 'src/app/utils/file.util';

@Component({
  selector: 'app-file-uploader',
  templateUrl: './file-uploader.component.html',
  styleUrls: ['./file-uploader.component.scss'],
})
export class FileUploaderComponent {
  @Input() uploadOnly = false;
  @Output() upload = new EventEmitter<File[]>();
  @ViewChild('fileUploader', { static: true })
  fileUploader!: ElementRef<HTMLInputElement>;
  iconAssets = environment.assetsIconsBaseUrl;
  imageAssets = environment.assetsImagesBaseUrl;
  accept = '.pdf,.xlsx,.doc,.jpg,.jpeg,.png,.mp3,.mp4';
  multiple = true;
  readonly MAX_FILE_SIZE = 262144000;
  constructor(private readonly toast: ToastrService) {}

  onChange(event: any) {
    const files = event.target.files;
    this.selectFiles(files);
    this.fileUploader.nativeElement.value = '';
  }

  selectFiles(files: FileList) {
    const rawFiles: File[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (acceptFile(file, this.accept)) {
        if (file.size > this.MAX_FILE_SIZE) {
          this.toast.warning(
            `${file.name} exceeds ${FileUtil.fileSizeFromByteToStr(
              this.MAX_FILE_SIZE
            )}`
          );
          continue;
        }
        rawFiles.push(file);
      }
    }
    this.upload.emit(rawFiles);
  }
}
