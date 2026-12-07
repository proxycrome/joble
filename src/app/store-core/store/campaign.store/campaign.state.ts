import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { Campaign } from 'src/app/suite/features/shared/models/contact';

export interface CampaignState extends EntityState<Campaign> {
  loading: boolean;
  error: string | null;
  pageSize: number;
}

export const campaignAdapter = createEntityAdapter<Campaign>({
  selectId: (campaign) => campaign.Id,
  sortComparer: (a, b) => {
    const aDate = new Date(a.CreatedAt);
    const bDate = new Date(b.CreatedAt);
    return bDate.getTime() - aDate.getTime();
  },
});

export const initialCampaignState =
  campaignAdapter.getInitialState<CampaignState>({
    entities: {},
    error: null,
    ids: [],
    loading: false,
    pageSize: 30,
  });

export const CAMPAIGN_STATE_KEY = 'campaigns';

export const campaignFeatureState =
  createFeatureSelector<CampaignState>(CAMPAIGN_STATE_KEY);
