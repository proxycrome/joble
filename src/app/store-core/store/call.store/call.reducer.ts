import { createReducer, on } from '@ngrx/store';
import { callAdapter, initialCallState } from './call.state';
import {
  fetchCalls,
  fetchCallsFailure,
  fetchCallsSuccess,
} from './call.actions';

export const callReducer = createReducer(
  initialCallState,
  on(fetchCalls, (state) => ({ ...state, loading: true, error: null })),
  on(fetchCallsSuccess, (state, { calls }) => {
    state = callAdapter.removeAll(state);
    return callAdapter.addMany(calls, { ...state, loading: false });
  }),
  on(fetchCallsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
