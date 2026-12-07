import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { TeamModel } from 'src/app/suite/features/shared/models/team/team.model';
import {
  UpdateWikiBatchFileAccessRequest,
  WikiBatchFile,
  WikiBatchFileAccessUpdate,
  WikiBatchFilesRequest,
  WikiFileDepartmentAccess,
} from 'src/app/suite/features/shared/models/wiki';

const SOURCE = `[Wiki Batch File]`;
export const fetchWikiBatchFiles = createAction(
  `${SOURCE} fetch wiki batch files`,
  props<{ request: WikiBatchFilesRequest }>()
);

export const fetchWikiBatchFilesSuccess = createAction(
  `${SOURCE} fetch wiki batch files success`,
  props<{ batches: WikiBatchFile[]; page: number; pageSize: number }>()
);

export const fetchWikiBatchFilesFailure = createAction(
  `${SOURCE} fetch wiki batch files error`,
  props<{ error: string }>()
);

export const updateWikiBatchFileAccess = createAction(
  `${SOURCE} update wiki batch file access`,
  props<{ request: UpdateWikiBatchFileAccessRequest }>()
);

export const updateWikiBatchFileAccessSuccess = createAction(
  `${SOURCE} update wiki batch file access success`,
  props<{ batch: WikiBatchFile }>()
);

export const updateWikiBatchFileAccessFailure = createAction(
  `${SOURCE} update wiki batch file access error`,
  props<{ error: string }>()
);

export const updateWikiBatchFile = createAction(
  `${SOURCE} update wiki batch file`,
  props<{ update: Update<WikiBatchFile> }>()
);

export const addWikiBatchFile = createAction(
  `${SOURCE} add wiki batch file`,
  props<{ batch: WikiBatchFile }>()
);

export const deleteWikiBatchFile = createAction(
  `${SOURCE} delete wiki batch file`,
  props<{ id: string }>()
);

export const clearWikiBatchFiles = createAction(
  `${SOURCE} clear wiki batch files`
);

export const grantDepartmentWikiBatchFileAccess = createAction(
  `${SOURCE} grant department access to a wiki batch file`,
  props<{ batchId: string; department: WikiFileDepartmentAccess }>()
);
export const grantDepartmentWikiBatchFileAccessFailure = createAction(
  `${SOURCE} grant department access to a wiki batch file failure`,
  props<{ batchId: string; departmentId: string }>()
);

export const revokeDepartmentWikiBatchFileAccess = createAction(
  `${SOURCE} revoke department access to a wiki batch file`,
  props<{ batchId: string; department: WikiFileDepartmentAccess }>()
);
export const revokeDepartmentWikiBatchFileAccessFailure = createAction(
  `${SOURCE} revoke department access to a wiki batch file failure`,
  props<{
    batchId: string;
    index: number;
    department: WikiFileDepartmentAccess;
  }>()
);
