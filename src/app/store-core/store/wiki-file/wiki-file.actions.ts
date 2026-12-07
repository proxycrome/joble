import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { TeamModel } from 'src/app/suite/features/shared/models/team/team.model';
import {
  UpdateWikiFileRequest,
  WikiFile,
  WikiFileDepartmentAccess,
} from 'src/app/suite/features/shared/models/wiki';

const SOURCE = `[Wiki Files]`;

export const fetchWikiFiles = createAction(`${SOURCE} fetch wiki files`);
export const fetchWikiFilesSuccess = createAction(
  `${SOURCE} fetch wiki files success`,
  props<{ files: WikiFile[]; page: number; pageSize: number }>()
);
export const fetchWikiFilesFailure = createAction(
  `${SOURCE} fetch wiki files failure`,
  props<{ error: string }>()
);
export const addWikiFiles = createAction(
  `${SOURCE} add wiki files`,
  props<{ files: WikiFile[] }>()
);
export const addWikiFile = createAction(
  `${SOURCE} add wiki file`,
  props<{ file: WikiFile }>()
);
export const updateWikiFile = createAction(
  `${SOURCE} update wiki file`,
  props<{ request: UpdateWikiFileRequest }>()
);
export const updateWikiFileSuccess = createAction(
  `${SOURCE} update wiki file success`,
  props<{ id: string; file: Partial<WikiFile> }>()
);
export const updateWikiFileFailure = createAction(
  `${SOURCE} update wiki file failure`,
  props<{ error: string }>()
);
export const deleteWikiFile = createAction(
  `${SOURCE} delete wiki file`,
  props<{ id: string; batchId: string }>()
);
export const deleteWikiFileSuccess = createAction(
  `${SOURCE} delete wiki file success`,
  props<{ id: string }>()
);
export const deleteWikiFileFailure = createAction(
  `${SOURCE} delete wiki file failure`,
  props<{ error: string }>()
);
export const updateWikiFiles = createAction(
  `${SOURCE} update wiki batch file`,
  props<{ update: Update<WikiFile>[] }>()
);
export const clearWikiFiles = createAction(`${SOURCE} clear all wiki files`);
export const clearWikiFilesByBatchId = createAction(
  `${SOURCE} clear all wiki files by batch id`,
  props<{ batchId: string }>()
);
export const grantDepartmentWikiFileAccess = createAction(
  `${SOURCE} grant department access to a wiki file`,
  props<{
    file: WikiFile;
    department: WikiFileDepartmentAccess;
  }>()
);

export const departmentWikiFileAccessCompleted = createAction(
  `${SOURCE} department access to a wiki file completed`
);
export const grantDepartmentWikiFileAccessFailure = createAction(
  `${SOURCE} grant department access to a wiki file failure`,
  props<{ fileId: string; departmentId: string }>()
);

export const revokeDepartmentWikiFileAccess = createAction(
  `${SOURCE} revoke department access to a wiki file`,
  props<{
    file: WikiFile;
    department: WikiFileDepartmentAccess;
  }>()
);
export const revokeDepartmentWikiFileAccessFailure = createAction(
  `${SOURCE} revoke department access to a wiki file failure`,
  props<{
    fileId: string;
    index: number;
    department: WikiFileDepartmentAccess;
  }>()
);
