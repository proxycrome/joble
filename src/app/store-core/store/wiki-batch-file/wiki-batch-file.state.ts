import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { WikiBatchFile } from 'src/app/suite/features/shared/models/wiki';

export interface WikiBatchFileState extends EntityState<WikiBatchFile> {
  loading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
}

export const wikiBatchFileAdapter = createEntityAdapter<WikiBatchFile>({
  selectId: (batch) => batch.BatchId,
});

export const initialWikiBatchFile =
  wikiBatchFileAdapter.getInitialState<WikiBatchFileState>({
    entities: {},
    error: null,
    ids: [],
    loading: false,
    page: 1,
    pageSize: 10,
  });

export const WIKI_BATCH_FILE_STATE_KEY = `wikiBatchFiles`;

export const wikiBatchFileFeatureState =
  createFeatureSelector<WikiBatchFileState>(WIKI_BATCH_FILE_STATE_KEY);
