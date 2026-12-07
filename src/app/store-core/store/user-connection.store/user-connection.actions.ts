import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { UserConnection } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

const ACTION_SOURCE = '[USER CONNECTION]';

export const addUsersConnection = createAction(
  `${ACTION_SOURCE} add users connection`,
  props<{ connections: UserConnection[] }>()
);

export const addUserConnection = createAction(
  `${ACTION_SOURCE} add user connection`,
  props<{ connection: UserConnection }>()
);

export const updateUsersConnection = createAction(
  `${ACTION_SOURCE} update user connection`,
  props<{ update: Update<UserConnection> }>()
);

export const deleteUserConnection = createAction(
  `${ACTION_SOURCE} delete user connection`,
  props<{ id: string }>()
);
