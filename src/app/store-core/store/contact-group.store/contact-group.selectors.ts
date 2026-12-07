import { createSelector } from '@ngrx/store';
import {
  contactGroupAdapter,
  contactGroupFeatureState,
} from './contact-group.state';

const { selectAll, selectEntities, selectTotal } =
  contactGroupAdapter.getSelectors();

export const selectAllContactGroups = createSelector(
  contactGroupFeatureState,
  selectAll
);

export const selectCampaignEntities = createSelector(
  contactGroupFeatureState,
  selectEntities
);

export const selectTotalContactGroups = createSelector(
  contactGroupFeatureState,
  (state) => state.totalCount
);

export const selectCampaignById = (id: string) =>
  createSelector(selectCampaignEntities, (entities) => entities[id]);
