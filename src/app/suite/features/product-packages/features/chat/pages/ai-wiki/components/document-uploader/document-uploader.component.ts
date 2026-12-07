import { DIALOG_DATA } from '@angular/cdk/dialog';
import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { environment } from 'src/environments/environments';
import {
  FileDocument,
  FileDocumentUploadStatus,
  UploaderViews,
  UploadModes,
} from '../../../../model/interfaces';
import { v4 as uuid } from 'uuid';
import { WikiService } from 'src/app/suite/features/shared/services/wiki.service';
import {
  UpdateWikiBatchFileAccessRequest,
  WikiBatchFile,
  WikiFileType,
  WikiFileUploadRequest,
} from 'src/app/suite/features/shared/models/wiki';
import { ToastrService } from 'ngx-toastr';
import { combineLatest, Subject, Subscription, takeUntil } from 'rxjs';
import { HttpEventType } from '@angular/common/http';
import { MatDialogRef } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import {
  addWikiFile,
  selectWikiFilesByBatchId,
  updateWikiFiles,
} from '@store/wiki-file';
import {
  addWikiBatchFile,
  deleteWikiBatchFile,
  selectWikiBatchFileById,
  updateWikiBatchFile,
  updateWikiBatchFileAccess,
} from '@store/wiki-batch-file';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { selectAllTeams } from '@store/team.store';
import { TeamModel } from 'src/app/suite/features/shared/models/team/team.model';

@Component({
  selector: 'app-document-uploader',
  templateUrl: './document-uploader.component.html',
  styleUrls: ['./document-uploader.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class DocumentUploaderComponent implements OnInit, OnDestroy {
  iconAssets = environment.assetsIconsBaseUrl;
  imageAssets = environment.assetsImagesBaseUrl;
  UploadModes = UploadModes;
  views = { main: false, upload: false };
  documents: FileDocument[] = [];
  batchId = `WIKI-${uuid()}`;
  selectedDepartments: string[] = [];
  uploadTracker: Map<string, Subscription> = new Map();
  batchFile?: WikiBatchFile;
  processing = false;
  departments: TeamModel[] = [];
  unsubscriber = new Subject<void>();

  constructor(
    @Inject(DIALOG_DATA)
    public data: {
      mode: UploadModes;
      batchId?: string;
    },
    private readonly cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<DocumentUploaderComponent>,
    private store: Store,
    private toastr: ToastrService,
    private readonly wikiService: WikiService
  ) {
    this.store
      .select(selectAllTeams)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((teams) => (this.departments = teams));
  }

  ngOnInit(): void {
    this.batchId = this.data.batchId || this.batchId;
    this.setView(UploaderViews.Upload);

    if (this.data.batchId) {
      const id = this.data.batchId;
      combineLatest([
        this.store.select(selectWikiBatchFileById(id)),
        this.store.select(selectWikiFilesByBatchId(id)),
      ])
        .pipe(takeUntil(this.unsubscriber))
        .subscribe(([batchFile, files]) => {
          if (batchFile) {
            this.batchFile = batchFile;
            this.selectedDepartments = batchFile.DepartmentAccess.filter(
              (d) => d.IsActive
            ).map((d) => d.DepartmentId);

            this.documents = files.map((d) => ({
              filename: d.FileName,
              id: d.Id,
              size: d.FileSize,
              type: d.WikiFileType,
              wikiFile: d,
            }));
            if (this.documents.length > 0) {
              this.setView(UploaderViews.Main);
            }
            this.cdr.detectChanges();
          }
        });
    }
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get mode() {
    return this.data.mode ?? UploadModes.File;
  }

  setView(mode: UploaderViews) {
    this.views.main = mode === UploaderViews.Main;
    this.views.upload = mode === UploaderViews.Upload;
  }

  toggleClose(closed: boolean) {
    this.dialogRef.disableClose = closed;
  }

  main() {
    this.setView(UploaderViews.Main);
  }

  onSelectFiles(files: File[]) {
    this.main();
    this.documents = [
      ...this.documents,
      ...files.map((d) => ({
        id: uuid(),
        filename: d.name,
        size: d.size,
        file: d,
        type: WikiFileType.TrainingMaterial,
      })),
    ];
  }

  onSelectDepartments(departments: string[]) {
    this.selectedDepartments = departments;
  }

  uploadFile(item: FileDocument) {
    if (!item.file) return;
    if (this.uploadTracker.get(item.id)) return;
    const request: WikiFileUploadRequest = {
      batchId: this.batchId,
      departmentIds: this.selectedDepartments,
      description: '',
      file: item.file,
      fileType: item.type,
    };

    const sub = this.wikiService.uploadFile(request).subscribe({
      next: (event) => {
        switch (event.type) {
          case HttpEventType.UploadProgress:
            item.progress = Math.round(
              (100 / (event.total ?? 0)) * event.loaded
            );
            item.uploadStatus = FileDocumentUploadStatus.Uploading;
            break;
          case HttpEventType.Response:
            const batch = event.body?.Data;
            const file = batch?.Files[0];

            item.uploadStatus = FileDocumentUploadStatus.Completed;
            this.uploadTracker.delete(item.id);

            if (file) {
              this.store.dispatch(addWikiFile({ file }));
              item.id = file.Id;
              item.wikiFile = file;
              item.file = undefined;

              if (batch) {
                this.store.dispatch(
                  addWikiBatchFile({
                    batch: {
                      ...batch,
                      Files: [],
                      BatchId: file.BatchId,
                      CreatedAt: file.UploadedDate,
                      DepartmentAccess: file.DepartmentAccess,
                      UploadedBy: file.UploadedBy,
                      UploadedById: file.UploadedById,
                      WikiFileType: file.WikiFileType,
                    },
                  })
                );
              }
            }
            break;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        item.progress = 0;
        if (item.uploadStatus !== FileDocumentUploadStatus.Cancelled) {
          item.uploadStatus = FileDocumentUploadStatus.Failed;
        }
        this.uploadTracker.delete(item.id);
        this.cdr.detectChanges();
      },
    });

    this.uploadTracker.set(item.id, sub);
  }

  cancelUpload(id: string, doc: FileDocument) {
    const tracker = this.uploadTracker.get(id);
    if (tracker) {
      if (!tracker.closed) {
        tracker.unsubscribe();
        this.uploadTracker.delete(id);
        doc.progress = 0;
        doc.uploadStatus = FileDocumentUploadStatus.Cancelled;
      }
    }
  }

  removeDocument(document: FileDocument) {
    const index = this.documents.findIndex((d) => d.id === document.id);

    if (index !== -1) {
      this.documents.splice(index, 1);

      if (document.wikiFile && this.documents.length === 0) {
        this.store.dispatch(
          deleteWikiBatchFile({ id: document.wikiFile.BatchId })
        );
        this.dialogRef.close();
      }
    }
  }

  updateDocument(document: FileDocument) {
    const index = this.documents.findIndex((d) => d.id === document.id);

    if (index !== -1) {
      this.documents[index] = document;
    }
  }

  save() {
    // if (this.selectedDepartments.length === 0) {
    //   this.toastr.warning(
    //     'You must grant at least one department access to the documents'
    //   );
    //   return;
    // }

    this.uploadFiles();
    this.updateDepartmentAccess();
  }

  uploadFiles() {
    const items = this.documents.filter((d) => !!d.file);
    if (items.length === 0 && !this.batchFile) {
      this.toastr.warning('You must add at least one document to be uploaded');
      return;
    }

    items.forEach((item) => {
      this.uploadFile(item);
    });
  }

  updateDepartmentAccess() {
    if (!this.batchFile) return;

    const BatchId = this.batchFile.BatchId;
    const request: UpdateWikiBatchFileAccessRequest = {
      BatchId,
      WikiDepartmentAccess: this.departments.map((d) => ({
        DepartmentId: d.Id,
        IsActive: this.selectedDepartments.includes(d.Id),
      })),
    };
    this.processing = true;
    this.wikiService.updateBatchFileAccess(request).subscribe({
      next: (response) => {
        this.processing = false;

        const data = response.Data;
        this.store.dispatch(
          updateWikiBatchFile({
            update: {
              id: data.BatchId,
              changes: {
                ...data,
                Files: [],
                DepartmentAccess: data.Files[0].DepartmentAccess || [],
              },
            },
          })
        );
        this.store.dispatch(
          updateWikiFiles({
            update: data.Files.map((d) => ({ id: d.Id, changes: d })),
          })
        );
      },
      error: (error) => {
        this.processing = false;
        this.toastr.error(httpErrorMessage(error));
      },
    });
  }

  trackById(index: number, { id }: FileDocument) {
    return id;
  }
}
