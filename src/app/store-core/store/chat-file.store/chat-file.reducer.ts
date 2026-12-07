import { createReducer, on } from '@ngrx/store';
import { chatFileAdapter, intialChatFileState } from './chat-file.state';
import {
  fetchChatFiles,
  fetchChatFilesFailure,
  fetchChatFilesSuccess,
  fetchUserChatFiles,
  fetchUserChatFilesFailure,
  fetchUserChatFilesSuccess,
} from './chat-file.action';

export const chatFileReducer = createReducer(
  intialChatFileState,
  on(fetchUserChatFiles, (state) => {
    return state;
  }),
  on(fetchUserChatFilesSuccess, (state, { response }) => {
    return chatFileAdapter.addMany(response, { ...state });
  }),
  on(fetchUserChatFilesFailure, (state, { err }) => {
    return state;
  }),
  on(fetchChatFiles, (state) => {
    return state;
  }),
  on(fetchChatFilesSuccess, (state, { response }) => {
    return chatFileAdapter.addMany(response, { ...state });
  }),
  on(fetchChatFilesFailure, (state, { err }) => {
    return state;
  })
);
