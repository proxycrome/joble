import { createReducer, on } from '@ngrx/store';
import {
  initialUserConnectionState,
  userConnectionAdapter,
} from './user-connection.state';
import * as UserConnectionActions from './user-connection.actions';

export const userConnectionReducer = createReducer(
  initialUserConnectionState,
  on(UserConnectionActions.addUserConnection, (state, { connection }) => {
    const connectionExist = state.entities[connection.userId];
    if (connectionExist) {
      return userConnectionAdapter.updateOne(
        { changes: connection, id: connection.userId },
        state
      );
    }

    return userConnectionAdapter.addOne(connection, state);
  }),
  on(UserConnectionActions.addUsersConnection, (state, { connections }) => {
    return userConnectionAdapter.addMany(connections, state);
  }),
  on(UserConnectionActions.updateUsersConnection, (state, { update }) => {
    return userConnectionAdapter.updateOne(update, state);
  }),
  on(UserConnectionActions.deleteUserConnection, (state, { id }) => {
    return userConnectionAdapter.removeOne(id, state);
  })
);
