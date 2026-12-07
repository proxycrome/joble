import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { WikiFile } from 'src/app/suite/features/shared/models/wiki';

export interface WikiFileState extends EntityState<WikiFile> {
  error: string | null;
  loading: boolean;
  page: number;
  pageSize: number;
}

export const wikiFileAdapter = createEntityAdapter<WikiFile>({
  selectId: (file) => file.Id,
});

export const initialWikiFile = wikiFileAdapter.getInitialState<WikiFileState>({
  entities: {},
  error: null,
  ids: [],
  loading: false,
  page: 1,
  pageSize: 0,
});

export const WIKI_FILE_STATE_KEY = 'wikiFiles';

export const wikiFilesFeatureState =
  createFeatureSelector<WikiFileState>(WIKI_FILE_STATE_KEY);
