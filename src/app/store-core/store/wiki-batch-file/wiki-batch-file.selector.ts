import { createSelector } from '@ngrx/store';
import {
  wikiBatchFileAdapter,
  wikiBatchFileFeatureState,
} from './wiki-batch-file.state';
import { wikiFilesFeatureState } from '@store/wiki-file';

const { selectAll, selectEntities } = wikiBatchFileAdapter.getSelectors();

export const selectAllWikiBatchFiles = createSelector(
  wikiBatchFileFeatureState,
  selectAll
);

export const selectAllWikiBatchFilesEntities = createSelector(
  wikiBatchFileFeatureState,
  selectEntities
);

export const selectWikiBatchFilesSortBy = (order: 'ASC' | 'DESC') =>
  createSelector(selectAllWikiBatchFiles, (files) => {
    files.sort((a, b) => {
      const aDate = new Date(a.CreatedAt).getTime();
      const bDate = new Date(b.CreatedAt).getTime();

      switch (order) {
        case 'ASC':
          return aDate - bDate;
        case 'DESC':
          return bDate - aDate;
        default:
          return aDate - bDate;
      }
    });
    return files;
  });

export const selectWikiBatchFilesPage = createSelector(
  wikiFilesFeatureState,
  (state) => state.page
);

export const selectWikiBatchFileById = (id: string) =>
  createSelector(selectAllWikiBatchFilesEntities, (entities) => entities[id]);
