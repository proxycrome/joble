import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewEncapsulation,
} from '@angular/core';
import {
  FileDocument,
  FileDocumentUploadStatus,
} from '../../../../model/interfaces';
import { environment } from 'src/environments/environments';
import { FileUtil } from 'src/app/utils/file.util';
import { WikiFileType } from 'src/app/suite/features/shared/models/wiki';
import { Store } from '@ngrx/store';
import { deleteWikiFile, updateWikiFile } from '@store/wiki-file';

@Component({
  selector: 'app-document-card',
  templateUrl: './document-card.component.html',
  styleUrls: ['./document-card.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class DocumentCardComponent implements OnInit, OnChanges {
  @Input() document!: FileDocument;
  @Output() remove = new EventEmitter<FileDocument>();
  @Output() update = new EventEmitter<FileDocument>();
  @Output() cancelUpload = new EventEmitter<string>();
  iconAssets = environment.assetsIconsBaseUrl;
  UploadStatus = FileDocumentUploadStatus;
  public size: string = '';
  public documentType?: WikiFileType;

  constructor(
    private readonly cdr: ChangeDetectorRef,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.setSize();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const documentChange = changes['document'];
    if (documentChange) {
      if (this.documentType && this.documentType !== this.document.type) {
        this.setDocumentType(this.document.type);
      } else {
        this.documentType = this.document.type;
      }
    }
  }

  // get icon() {
  //   if (this.canDelete) {
  //     return `${this.iconAssets}trash-red.svg`;
  //   }

  //   if (this.canPause) {
  //     return `${this.iconAssets}pause-dark.svg`;
  //   }

  //   return `${this.iconAssets}close-dark.svg`;
  // }

  get canPause() {
    return this.document.progress && this.document.progress > 0;
  }

  // get canDelete() {
  //   return !this.document.isUploading || this.document.progress === 100;
  // }

  // get canStop() {
  //   return !this.canDelete && !this.canPause;
  // }

  get isText() {
    return !!this.document.wikiFile?.TextContent;
  }

  get filename() {
    if (this.document.wikiFile?.TextContent) {
      return `${this.document.wikiFile.Id}.txt`;
    }
    return this.document.filename || '';
  }

  get name() {
    return FileUtil.normalizeFilename(this.filename);
  }

  get extname() {
    return FileUtil.getExtname(this.filename);
  }

  // get name() {
  //   return FileUtil.normalizeFilename(this.document.filename);
  // }

  // get size() {
  //   return FileUtil.fileSizeFromByteToStr(this.document.size);
  // }

  get statusText() {
    switch (this.document.uploadStatus) {
      case FileDocumentUploadStatus.Cancelled:
        return 'cancelled';
      case FileDocumentUploadStatus.Completed:
        return 'uploaded';
      case FileDocumentUploadStatus.Failed:
        return 'failed';
      case FileDocumentUploadStatus.Uploading:
        return 'uploading';
      default:
        return '';
    }
  }

  setSize() {
    if (this.document.wikiFile?.TextContent) {
      this.size = FileUtil.textSizeInFormattedStr(
        this.document.wikiFile?.TextContent
      );
    } else {
      this.size = FileUtil.fileSizeFromByteToStr(this.document.size);
    }
  }

  onRemove() {
    this.remove.emit(this.document);
    if (this.document.wikiFile) {
      this.store.dispatch(
        deleteWikiFile({
          id: this.document.wikiFile.Id,
          batchId: this.document.wikiFile.BatchId,
        })
      );
    }
  }

  onCancel() {
    this.cancelUpload.emit(this.document.id);
  }

  setDocumentType(type: WikiFileType) {
    if (this.documentType === type) return;

    this.documentType = type;
    this.update.emit({ ...this.document, type });

    const file = this.document.wikiFile;
    if (file && file.WikiFileType === type) {
      this.store.dispatch(
        updateWikiFile({ request: { FileId: file.Id, WikiFileType: type } })
      );
    }
    this.cdr.detectChanges();
  }
}
