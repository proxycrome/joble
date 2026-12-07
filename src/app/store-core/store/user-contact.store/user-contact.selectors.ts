import { createSelector } from '@ngrx/store';
import {
  userContactAdapter,
  userContactFeatureState,
} from './user-contact.state';

const { selectAll, selectEntities, selectTotal } =
  userContactAdapter.getSelectors();

export const selectAllUserContacts = createSelector(
  userContactFeatureState,
  selectAll
);

export const selectUserContactEntities = createSelector(
  userContactFeatureState,
  selectEntities
);

export const selectUserContactById = (id: string) =>
  createSelector(selectUserContactEntities, (entities) => entities[id]);
