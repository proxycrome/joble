import { createSelector } from '@ngrx/store';
import {
  aiPhoneActivityAdapter,
  aiPhoneActivityFeatureState,
} from './ai-phone-activity.state';

const { selectAll, selectEntities } = aiPhoneActivityAdapter.getSelectors();

export const selectAllAiPhoneActivities = createSelector(
  aiPhoneActivityFeatureState,
  selectAll
);

export const selectAiPhoneActivitiesEntities = createSelector(
  aiPhoneActivityFeatureState,
  selectEntities
);

export const selectAiPhoneActivityById = (id: string) =>
  createSelector(selectAiPhoneActivitiesEntities, (entities) => entities[id]);

export const selectAiActivityPage = createSelector(
  aiPhoneActivityFeatureState,
  (state) => state.page
);

export const selectAiActivityPageSize = createSelector(
  aiPhoneActivityFeatureState,
  (state) => state.pageSize
);
