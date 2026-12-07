import { createReducer, on } from '@ngrx/store';
import { initialWikiFile, wikiFileAdapter } from './wiki-file.state';
import {
  addWikiFile,
  addWikiFiles,
  clearWikiFiles,
  deleteWikiFile,
  deleteWikiFileFailure,
  deleteWikiFileSuccess,
  fetchWikiFiles,
  fetchWikiFilesFailure,
  fetchWikiFilesSuccess,
  grantDepartmentWikiFileAccess,
  grantDepartmentWikiFileAccessFailure,
  revokeDepartmentWikiFileAccess,
  revokeDepartmentWikiFileAccessFailure,
  updateWikiFile,
  updateWikiFileFailure,
  updateWikiFiles,
  updateWikiFileSuccess,
} from './wiki-file.actions';

export const wikiFileReducer = createReducer(
  initialWikiFile,
  on(fetchWikiFiles, (state) => ({ ...state, error: null, loading: true })),
  on(fetchWikiFilesSuccess, (state, { files, page, pageSize }) => {
    const updates = files.filter((d) => !!state.entities[d.Id]);
    const newFiles = files.filter((d) => !state.entities[d.Id]);

    if (updates.length > 0) {
      state = wikiFileAdapter.updateMany(
        updates.map((d) => ({ id: d.Id, changes: d })),
        { ...state }
      );
    }
    return wikiFileAdapter.addMany(newFiles, {
      ...state,
      page,
      pageSize,
      error: null,
      loading: false,
    });
  }),
  on(fetchWikiFilesFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),
  on(addWikiFiles, (state, { files }) => {
    const updates = files.filter((d) => !!state.entities[d.Id]);
    const newFiles = files.filter((d) => !state.entities[d.Id]);

    if (updates.length > 0) {
      state = wikiFileAdapter.updateMany(
        updates.map((d) => ({ id: d.Id, changes: d })),
        { ...state }
      );
    }
    return wikiFileAdapter.addMany(newFiles, {
      ...state,
      error: null,
      loading: false,
    });
  }),
  on(addWikiFile, (state, { file }) => {
    if (state.entities[file.Id]) {
      return wikiFileAdapter.updateOne(
        { id: file.Id, changes: file },
        { ...state }
      );
    }
    return wikiFileAdapter.addOne(file, {
      ...state,
      error: null,
      loading: false,
    });
  }),
  on(updateWikiFile, (state) => ({ ...state, error: null })),
  on(updateWikiFileSuccess, (state, { id, file }) => {
    return wikiFileAdapter.updateOne({ id, changes: file }, { ...state });
  }),
  on(updateWikiFileFailure, (state, { error }) => ({ ...state, error })),
  on(deleteWikiFile, (state) => ({ ...state, error: null })),
  on(deleteWikiFileSuccess, (state, { id }) => {
    return wikiFileAdapter.removeOne(id, { ...state });
  }),
  on(deleteWikiFileFailure, (state, { error }) => ({ ...state, error })),
  on(updateWikiFiles, (state, { update }) =>
    wikiFileAdapter.updateMany(update, { ...state })
  ),
  on(clearWikiFiles, (state) => {
    return wikiFileAdapter.removeAll({
      ...state,
      error: null,
      loading: false,
      page: 1,
      pageSize: 10,
    });
  }),
  on(grantDepartmentWikiFileAccess, (state, { file, department }) => {
    const fileExists = state.entities[file.Id];
    if (fileExists) {
      return wikiFileAdapter.updateOne(
        {
          id: file.Id,
          changes: {
            DepartmentAccess: [
              ...fileExists.DepartmentAccess.filter(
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
    grantDepartmentWikiFileAccessFailure,
    (state, { fileId, departmentId }) => {
      const batch = state.entities[fileId];
      if (batch) {
        return wikiFileAdapter.updateOne(
          {
            id: fileId,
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
  on(revokeDepartmentWikiFileAccess, (state, { file, department }) => {
    const fileExists = state.entities[file.Id];
    if (fileExists) {
      return wikiFileAdapter.updateOne(
        {
          id: file.Id,
          changes: {
            DepartmentAccess: file.DepartmentAccess.filter(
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
    revokeDepartmentWikiFileAccessFailure,
    (state, { fileId, index, department }) => {
      const file = state.entities[fileId];
      if (file) {
        const DepartmentAccess = [...file.DepartmentAccess];
        DepartmentAccess.splice(index, 0, department);
        return wikiFileAdapter.updateOne(
          {
            id: fileId,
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
