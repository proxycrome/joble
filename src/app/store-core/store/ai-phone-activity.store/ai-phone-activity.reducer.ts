import { createReducer, on } from '@ngrx/store';
import {
  aiPhoneActivityAdapter,
  initialAiPhoneActivityState,
} from './ai-phone-activity.state';
import {
  fetchAiPhoneActivities,
  fetchAiPhoneActivitiesFailure,
  fetchAiPhoneActivitiesSuccess,
} from './ai-phone-activity.actions';

export const aiPhoneActivityReducer = createReducer(
  initialAiPhoneActivityState,
  on(fetchAiPhoneActivities, (state) => ({
    ...state,
    loading: false,
    error: null,
  })),
  on(fetchAiPhoneActivitiesSuccess, (state, { activities, page, pageSize }) => {
    if (page === 1) {
      state = aiPhoneActivityAdapter.removeAll({ ...state, page, pageSize });
    }

    return aiPhoneActivityAdapter.addMany(activities, {
      ...state,
      page,
      pageSize,
      error: null,
    });
  }),
  on(fetchAiPhoneActivitiesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
