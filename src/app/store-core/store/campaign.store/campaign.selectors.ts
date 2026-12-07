import { createSelector } from '@ngrx/store';
import { campaignAdapter, campaignFeatureState } from './campaign.state';

const { selectAll, selectEntities, selectTotal } =
  campaignAdapter.getSelectors();

export const selectAllCampaigns = createSelector(
  campaignFeatureState,
  selectAll
);

export const selectCampaignEntities = createSelector(
  campaignFeatureState,
  selectEntities
);

export const selectTotalCampaigns = createSelector(
  campaignFeatureState,
  selectTotal
);

export const selectCampaignById = (id: string) =>
  createSelector(selectCampaignEntities, (entities) => entities[id]);

export const selectCampaignError = createSelector(
  campaignFeatureState,
  (state) => state.error
);
