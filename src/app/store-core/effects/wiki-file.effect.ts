import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  clearWikiBatchFiles,
  deleteWikiBatchFile,
  fetchWikiBatchFiles,
  fetchWikiBatchFilesFailure,
  fetchWikiBatchFilesSuccess,
  grantDepartmentWikiBatchFileAccess,
  grantDepartmentWikiBatchFileAccessFailure,
  revokeDepartmentWikiBatchFileAccess,
  revokeDepartmentWikiBatchFileAccessFailure,
  updateWikiBatchFile,
  updateWikiBatchFileAccess,
  updateWikiBatchFileAccessFailure,
  updateWikiBatchFileAccessSuccess,
} from '@store/wiki-batch-file';
import {
  addWikiFiles,
  clearWikiFiles,
  deleteWikiFile,
  deleteWikiFileFailure,
  deleteWikiFileSuccess,
  departmentWikiFileAccessCompleted,
  grantDepartmentWikiFileAccess,
  grantDepartmentWikiFileAccessFailure,
  revokeDepartmentWikiFileAccess,
  revokeDepartmentWikiFileAccessFailure,
  selectWikiFilesByBatchId,
  updateWikiFile,
  updateWikiFileFailure,
  updateWikiFileSuccess,
} from '@store/wiki-file';
import { catchError, map, mergeMap, of, take } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { WikiFile } from 'src/app/suite/features/shared/models/wiki';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { WikiService } from 'src/app/suite/features/shared/services/wiki.service';

@Injectable()
export class WikiFileEffects {
  fetchWikiBatchFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(fetchWikiBatchFiles),
      mergeMap(({ request }) => {
        this.notifier.loading.next(true);
        return this.wikiService
          .fetchFiles({ ...request, GroupByBatch: true })
          .pipe(
            map((response) => {
              this.notifier.loading.next(false);
              const files: WikiFile[] = [];
              for (const item of response.Data.BatchGroups) {
                files.push(...item.Files);
              }
              if (request.PageNumber === 1) {
                this.store.dispatch(clearWikiBatchFiles());
                this.store.dispatch(clearWikiFiles());
              }
              this.store.dispatch(addWikiFiles({ files }));
              return fetchWikiBatchFilesSuccess({
                batches: response.Data.BatchGroups,
                page: response.Data.Pagination.CurrentPage,
                pageSize: response.Data.Pagination.PageSize,
              });
            }),
            catchError((error) => {
              this.notifier.loading.next(false);
              return of(
                fetchWikiBatchFilesFailure({ error: httpErrorMessage(error) })
              );
            })
          );
      })
    )
  );

  updateWikiFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateWikiFile),
      mergeMap(({ request }) => {
        return this.wikiService.updateFile(request).pipe(
          map((response) => {
            return updateWikiFileSuccess({
              id: request.FileId,
              file: {
                WikiFileType: request.WikiFileType,
                Description: request.Description,
              },
            });
          }),
          catchError((error) =>
            of(updateWikiFileFailure({ error: httpErrorMessage(error) }))
          )
        );
      })
    )
  );

  updateWikiBatchFileAccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateWikiBatchFileAccess),
      mergeMap(({ request }) => {
        return this.wikiService.updateBatchFileAccess(request).pipe(
          map((response) => {
            const files = response.Data.Files;
            const batch = { ...response.Data, Files: [] };
            this.store.dispatch(addWikiFiles({ files }));
            return updateWikiBatchFile({
              update: {
                id: batch.BatchId,
                changes: { DepartmentAccess: files[0].DepartmentAccess },
              },
            });
          }),
          catchError((error) =>
            of(
              updateWikiBatchFileAccessFailure({
                error: httpErrorMessage(error),
              })
            )
          )
        );
      })
    )
  );

  grantDepartmentWikiFileAccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(grantDepartmentWikiFileAccess),
      mergeMap(({ department, file }) => {
        this.store.dispatch(
          grantDepartmentWikiBatchFileAccess({
            batchId: file.BatchId,
            department,
          })
        );
        return this.wikiService
          .updateBatchFileAccess({
            BatchId: file.BatchId,
            WikiDepartmentAccess: [
              { DepartmentId: department.DepartmentId, IsActive: true },
            ],
          })
          .pipe(
            map(() => departmentWikiFileAccessCompleted()),
            catchError((error) => {
              this.store.dispatch(
                grantDepartmentWikiBatchFileAccessFailure({
                  batchId: file.BatchId,
                  departmentId: department.DepartmentId,
                })
              );
              return of(
                grantDepartmentWikiFileAccessFailure({
                  departmentId: department.DepartmentId,
                  fileId: file.Id,
                })
              );
            })
          );
      })
    )
  );

  revokeDepartmentWikiFileAccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(revokeDepartmentWikiFileAccess),
      mergeMap(({ department, file }) => {
        this.store.dispatch(
          revokeDepartmentWikiBatchFileAccess({
            batchId: file.BatchId,
            department,
          })
        );

        const index = file.DepartmentAccess.findIndex(
          (d) => d.DepartmentId === department.DepartmentId
        );
        return this.wikiService
          .updateBatchFileAccess({
            BatchId: file.BatchId,
            WikiDepartmentAccess: [
              { DepartmentId: department.DepartmentId, IsActive: false },
            ],
          })
          .pipe(
            map(() => departmentWikiFileAccessCompleted()),
            catchError((error) => {
              this.store.dispatch(
                revokeDepartmentWikiBatchFileAccessFailure({
                  batchId: file.BatchId,
                  department,
                  index,
                })
              );
              return of(
                revokeDepartmentWikiFileAccessFailure({
                  department: department,
                  fileId: file.Id,
                  index,
                })
              );
            })
          );
      })
    )
  );

  deleteWikiFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(deleteWikiFile),
      mergeMap(({ id, batchId }) => {
        return this.wikiService.deleteWikiFile(id).pipe(
          map(() => {
            this.store
              .select(selectWikiFilesByBatchId(batchId))
              .pipe(take(1))
              .subscribe((files) => {
                if (files.length === 1) {
                  this.store.dispatch(deleteWikiBatchFile({ id: batchId }));
                }
              });
            return deleteWikiFileSuccess({
              id,
            });
          }),
          catchError((error) =>
            of(deleteWikiFileFailure({ error: httpErrorMessage(error) }))
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly notifier: NotifierService,
    private readonly store: Store,
    private readonly wikiService: WikiService
  ) {}
}
