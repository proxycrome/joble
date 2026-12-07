import { createAction, props } from '@ngrx/store';
import {
  Campaign,
  CreateCampaignRequest,
  UpdateCampaignRequest,
} from 'src/app/suite/features/shared/models/contact';

const SOURCE = '[Campaign]';
export const fetchUserCampaigns = createAction(
  `${SOURCE} fetch user campaigns`,
  props<{ page: number; pageSize: number; filter: 'Active' | 'Completed' }>()
);

export const fetchUserCampaignsSuccess = createAction(
  `${SOURCE} fetch user campaigns success`,
  props<{ campaigns: Campaign[] }>()
);

export const fetchUserCampaignsFailure = createAction(
  `${SOURCE} fetch user campaigns failure`,
  props<{ error: string }>()
);

export const createCampaign = createAction(
  `${SOURCE} create campaign`,
  props<{ request: CreateCampaignRequest }>()
);

export const createCampaignSuccess = createAction(
  `${SOURCE} create campaign success`,
  props<{ campaign: Campaign }>()
);

export const createCampaignFailure = createAction(
  `${SOURCE} create campaign failure`,
  props<{ error: string }>()
);

export const updateCampaign = createAction(
  `${SOURCE} update campaign`,
  props<{ request: UpdateCampaignRequest }>()
);

export const updateCampaignSuccess = createAction(
  `${SOURCE} update campaign success`,
  props<{ campaign: Campaign }>()
);

export const updateCampaignFailure = createAction(
  `${SOURCE} update campaign failure`,
  props<{ error: string }>()
);

export const deleteCampaign = createAction(
  `${SOURCE} delete campaign`,
  props<{ id: string }>()
);

export const deleteCampaignSuccess = createAction(
  `${SOURCE} delete campaign success`,
  props<{ id: string }>()
);

export const deleteCampaignFailure = createAction(
  `${SOURCE} delete campaign failure`,
  props<{ error: string; id: string }>()
);

export const addOrUpdateCampaign = createAction(
  `${SOURCE} add or update campaign`,
  props<{ campaign: Campaign }>()
);

export const clearCampaignError = createAction(
  `${SOURCE} clear campaign error`
);

export const clearCampaigns = createAction(`${SOURCE} clear campaigns`);
