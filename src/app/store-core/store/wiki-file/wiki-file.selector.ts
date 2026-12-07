import { createSelector } from '@ngrx/store';
import { wikiFileAdapter, wikiFilesFeatureState } from './wiki-file.state';

const { selectAll, selectEntities } = wikiFileAdapter.getSelectors();

export const selectAllWikiFiles = createSelector(
  wikiFilesFeatureState,
  selectAll
);

export const selectWikiFileEntities = createSelector(
  wikiFilesFeatureState,
  selectEntities
);

export const selectWikiFilesByBatchId = (batchId: string) =>
  createSelector(selectAllWikiFiles, (files) => {
    return files.filter((d) => d.BatchId === batchId);
  });

export const selectWikiFileById = (id: string) =>
  createSelector(selectWikiFileEntities, (entities) => {
    return entities[id];
  });
