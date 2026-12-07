import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { Call } from 'src/app/suite/features/shared/models/telephony';

export interface CallState extends EntityState<Call> {
  error: string | null;
  loading: boolean;
}

export const callAdapter = createEntityAdapter<Call>({
  selectId: (call) => call.Id,
});

export const initialCallState = callAdapter.getInitialState<CallState>({
  entities: {},
  ids: [],
  error: null,
  loading: false,
});

export const CALL_STATE_KEY = 'calls';

export const callFeatureState =
  createFeatureSelector<CallState>(CALL_STATE_KEY);
