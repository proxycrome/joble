import { EntityState, createEntityAdapter } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { UserConnection } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

export interface UserConnectionState extends EntityState<UserConnection> {}

export const userConnectionAdapter = createEntityAdapter<UserConnection>({
  selectId: (connection) => connection.jobProUserId,
});

export const initialUserConnectionState =
  userConnectionAdapter.getInitialState();

export const getUserConnectionState =
  createFeatureSelector<UserConnectionState>('userConnection');
