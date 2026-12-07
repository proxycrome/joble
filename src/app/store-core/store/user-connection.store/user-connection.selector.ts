import { createSelector } from '@ngrx/store';
import {
  getUserConnectionState,
  userConnectionAdapter,
} from './user-connection.state';

export const { selectAll, selectEntities, selectIds, selectTotal } =
  userConnectionAdapter.getSelectors();

export const selectAllUserConnections = createSelector(
  getUserConnectionState,
  (state) => selectAll(state)
);

export const selectUserConnectionById = (id: string) =>
  createSelector(getUserConnectionState, (state) => selectEntities(state)[id]);
