import { createReducer, on } from '@ngrx/store';
import { campaignAdapter, initialCampaignState } from './campaign.state';
import {
  addOrUpdateCampaign,
  clearCampaignError,
  clearCampaigns,
  createCampaign,
  createCampaignFailure,
  createCampaignSuccess,
  deleteCampaign,
  deleteCampaignFailure,
  deleteCampaignSuccess,
  fetchUserCampaigns,
  fetchUserCampaignsFailure,
  fetchUserCampaignsSuccess,
  updateCampaign,
  updateCampaignFailure,
  updateCampaignSuccess,
} from './campaign.actions';
import { Update } from '@ngrx/entity';
import { Campaign } from 'src/app/suite/features/shared/models/contact';

export const campaignReducer = createReducer(
  initialCampaignState,
  on(fetchUserCampaigns, (state) => ({ ...state, loading: true, error: null })),
  on(fetchUserCampaignsSuccess, (state, { campaigns }) => {
    const updates: Update<Campaign>[] = campaigns
      .filter((d) => state.entities[d.Id])
      .map((d) => ({ id: d.Id, changes: d }));

    const newCampaigns = campaigns.filter((d) => !state.entities[d.Id]);

    if (updates.length) {
      state = campaignAdapter.updateMany(updates, { ...state });
    }
    return campaignAdapter.addMany(newCampaigns, { ...state, loading: false });
  }),
  on(fetchUserCampaignsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(createCampaign, (state) => ({ ...state, error: null })),
  on(createCampaignSuccess, (state, { campaign }) => {
    return campaignAdapter.addOne(campaign, { ...state });
  }),
  on(createCampaignFailure, (state, { error }) => ({ ...state, error })),
  on(updateCampaign, (state) => ({ ...state, error: null })),
  on(updateCampaignSuccess, (state, { campaign }) => {
    return campaignAdapter.updateOne(
      { id: campaign.Id, changes: campaign },
      { ...state }
    );
  }),
  on(updateCampaignFailure, (state, { error }) => ({ ...state, error })),
  on(deleteCampaign, (state) => ({ ...state, error: null })),
  on(deleteCampaignSuccess, (state, { id }) => {
    return campaignAdapter.removeOne(id, { ...state });
  }),
  on(deleteCampaignFailure, (state, { error }) => ({ ...state, error })),
  on(addOrUpdateCampaign, (state, { campaign }) => {
    if (state.entities[campaign.Id]) {
      return campaignAdapter.updateOne(
        { id: campaign.Id, changes: campaign },
        { ...state }
      );
    }
    return campaignAdapter.addOne(campaign, { ...state });
  }),
  on(clearCampaignError, (state) => ({ ...state, error: null })),
  on(clearCampaigns, (state) => campaignAdapter.removeAll({ ...state }))
);
