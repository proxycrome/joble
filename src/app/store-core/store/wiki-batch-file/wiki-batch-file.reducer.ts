import { createReducer, on } from '@ngrx/store';
import {
  initialWikiBatchFile,
  wikiBatchFileAdapter,
} from './wiki-batch-file.state';
import {
  addWikiBatchFile,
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
} from './wiki-batch-file.actions';

export const wikiBatchFileReducer = createReducer(
  initialWikiBatchFile,
  on(fetchWikiBatchFiles, (state) => ({
    ...state,
    error: null,
    loading: true,
  })),
  on(fetchWikiBatchFilesSuccess, (state, { batches, page, pageSize }) => {
    const updates = batches.filter((d) => !!state.entities[d.BatchId]);
    const newBatches = batches.filter((d) => !state.entities[d.BatchId]);

    if (updates.length > 0) {
      state = wikiBatchFileAdapter.updateMany(
        updates.map((d) => ({
          id: d.BatchId,
          changes: {
            ...d,
            Files: [],
            CreatedAt: d.Files[0]?.UploadedDate,
            UploadedBy: d.Files[0]?.UploadedBy,
            UploadedById: d.Files[0]?.UploadedById,
            DepartmentAccess: d.Files[0]?.DepartmentAccess,
          },
        })),
        { ...state }
      );
    }

    return wikiBatchFileAdapter.addMany(
      newBatches.map((d) => ({
        ...d,
        Files: [],
        CreatedAt: d.Files[0]?.UploadedDate,
        UploadedBy: d.Files[0]?.UploadedBy,
        UploadedById: d.Files[0]?.UploadedById,
        DepartmentAccess: d.Files[0]?.DepartmentAccess,
      })),
      { ...state, page, pageSize, loading: false }
    );
  }),
  on(fetchWikiBatchFilesFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),
  on(updateWikiBatchFile, (state, { update }) =>
    wikiBatchFileAdapter.updateOne(update, { ...state })
  ),
  on(addWikiBatchFile, (state, { batch }) =>
    wikiBatchFileAdapter.addOne(batch, { ...state })
  ),
  on(deleteWikiBatchFile, (state, { id }) =>
    wikiBatchFileAdapter.removeOne(id, { ...state })
  ),
  on(clearWikiBatchFiles, (state) =>
    wikiBatchFileAdapter.removeAll({ ...state, page: 1, pageSize: 30 })
  ),
  on(grantDepartmentWikiBatchFileAccess, (state, { batchId, department }) => {
    const batch = state.entities[batchId];
    if (batch) {
      return wikiBatchFileAdapter.updateOne(
        {
          id: batchId,
          changes: {
            DepartmentAccess: [
              ...batch.DepartmentAccess.filter(
                (d) => d.DepartmentId !== department.DepartmentId
              ),
              department,
            ],
          },
        },
        { ...state }
      );
    }
    return state;
  }),
  on(
    grantDepartmentWikiBatchFileAccessFailure,
    (state, { batchId, departmentId }) => {
      const batch = state.entities[batchId];
      if (batch) {
        return wikiBatchFileAdapter.updateOne(
          {
            id: batchId,
            changes: {
              DepartmentAccess: batch.DepartmentAccess.filter(
                (d) => d.DepartmentId === departmentId
              ),
            },
          },
          { ...state }
        );
      }
      return state;
    }
  ),
  on(revokeDepartmentWikiBatchFileAccess, (state, { batchId, department }) => {
    const batch = state.entities[batchId];
    if (batch) {
      return wikiBatchFileAdapter.updateOne(
        {
          id: batchId,
          changes: {
            DepartmentAccess: batch.DepartmentAccess.filter(
              (d) => d.DepartmentId !== department.DepartmentId
            ),
          },
        },
        { ...state }
      );
    }
    return state;
  }),
  on(
    revokeDepartmentWikiBatchFileAccessFailure,
    (state, { batchId, index, department }) => {
      const batch = state.entities[batchId];
      if (batch) {
        const DepartmentAccess = [...batch.DepartmentAccess];
        DepartmentAccess.splice(index, 0, department);
        return wikiBatchFileAdapter.updateOne(
          {
            id: batchId,
            changes: {
              DepartmentAccess,
            },
          },
          { ...state }
        );
      }
      return state;
    }
  )
);
