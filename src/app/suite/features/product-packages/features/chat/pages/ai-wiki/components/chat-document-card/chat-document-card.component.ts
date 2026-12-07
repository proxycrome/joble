import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FileUtil } from 'src/app/utils/file.util';
import { environment } from 'src/environments/environments';
import { AIWikiDocument } from '../../models/ai-wiki-message';
import { WikiFile } from 'src/app/suite/features/shared/models/wiki';
import { MatDialog } from '@angular/material/dialog';
import { DocumentUploaderComponent } from '../document-uploader/document-uploader.component';
import { TeamModel } from 'src/app/suite/features/shared/models/team/team.model';
import { Store } from '@ngrx/store';
import {
  deleteWikiFile,
  grantDepartmentWikiFileAccess,
  revokeDepartmentWikiFileAccess,
  selectWikiFilesByBatchId,
} from '@store/wiki-file';
import { ConfirmationModalComponent } from '../../../../../jobble-calendar/modals/confirmation-modal/confirmation-modal.component';
import { FileViewerComponent } from 'src/app/suite/features/shared/components/file/components/file-viewer/file-viewer.component';
import {
  FileDTO,
  FileViewerDialogData,
} from 'src/app/suite/features/shared/models/file';

@Component({
  selector: 'app-chat-document-card',
  templateUrl: './chat-document-card.component.html',
  styleUrls: ['./chat-document-card.component.scss'],
})
export class ChatDocumentCardComponent implements OnInit, OnChanges {
  @Input() document!: WikiFile;
  @Input() isStacked = false;
  iconAssets = environment.assetsIconsBaseUrl;
  cardStyle: { [x: string]: boolean } = {};
  size: string = '';
  selectedDepartments: string[] = [];
  constructor(
    private readonly dialog: MatDialog,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    if (this.document.TextContent) {
      this.size = FileUtil.fileSizeFromByteToStr(
        new TextEncoder().encode(this.document.TextContent).length
      );
    } else {
      this.size = this.document.FileSizeFormatted;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.cardStyle['shadow'] = this.isStacked;
    this.selectedDepartments = this.document.DepartmentAccess.filter(
      (d) => d.IsActive
    ).map((d) => d.DepartmentId);
  }

  // get size() {
  //   return this.document.FileSizeFormatted; //FileUtil.fileSizeFromByteToStr(this.document.size);
  // }

  get isText() {
    return !!this.document.TextContent;
  }

  get filename() {
    if (this.document.TextContent) {
      return `${this.document.Id}.txt`;
    }
    return this.document.FileName || '';
  }

  get name() {
    return FileUtil.normalizeFilename(this.filename);
  }

  get extname() {
    return FileUtil.getExtname(this.filename);
  }

  openUploader() {
    this.dialog.open(DocumentUploaderComponent, {
      data: { batchId: this.document.BatchId },
    });
  }

  addDepartment(department: TeamModel) {
    this.store.dispatch(
      grantDepartmentWikiFileAccess({
        department: {
          DepartmentId: department.Id,
          DepartmentName: department.Name,
          IsActive: true,
        },
        file: this.document,
      })
    );
  }

  removeDepartment(department: TeamModel) {
    this.store.dispatch(
      revokeDepartmentWikiFileAccess({
        file: this.document,
        department: {
          DepartmentId: department.Id,
          DepartmentName: department.Name,
          IsActive: false,
        },
      })
    );
  }

  onDelete() {
    this.dialog
      .open(ConfirmationModalComponent, {
        data: {
          question:
            'This document will be deleted and removed from Wiki Training',
          key: 'Delete',
        },
      })
      .afterClosed()
      .subscribe((response) => {
        if (response) {
          this.store.dispatch(
            deleteWikiFile({
              id: this.document.Id,
              batchId: this.document.BatchId,
            })
          );
        }
      });
  }

  preview() {
    const files = this.store.selectSignal(
      selectWikiFilesByBatchId(this.document.BatchId)
    );
    this.dialog.open<FileViewerComponent, FileViewerDialogData>(
      FileViewerComponent,
      {
        data: {
          files: files().map((d) => {
            const data: FileDTO = {
              id: d.Id,
              filename: d.FileName,
              size: d.FileSize,
              url: d.PresignedUrl,
              uploadedBy: d.UploadedBy,
              uploadedById: d.UploadedById,
            };
            if (this.isText) {
              const blob = new Blob([this.document.TextContent || ''], {
                type: 'plain/text',
              });
              data.text = d.TextContent ?? '';
              data.filename = `${d.Id}.txt`;
            }
            return data;
          }),
          selectedIndex: 0,
        },
        backdropClass: 'dark-overlay',
      }
    );
  }
}
