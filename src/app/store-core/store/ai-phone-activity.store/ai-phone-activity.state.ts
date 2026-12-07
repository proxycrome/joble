import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import {
  AiPhoneActivity,
  AiPhoneActivityType,
} from 'src/app/suite/features/shared/models/ai-agent';

export interface AiPhoneActivityState extends EntityState<AiPhoneActivity> {
  loading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  //   filters: {
  //     activityType: AiPhoneActivityType;
  //   } | null;
}

export const aiPhoneActivityAdapter = createEntityAdapter<AiPhoneActivity>({
  selectId: (d) => d.Id,
});

export const initialAiPhoneActivityState =
  aiPhoneActivityAdapter.getInitialState<AiPhoneActivityState>({
    entities: {},
    error: null,
    ids: [],
    loading: false,
    page: 1,
    pageSize: 20,
  });

export const AI_PHONE_ACTIVITY_STATE = 'aiPhoneActivities';

export const aiPhoneActivityFeatureState =
  createFeatureSelector<AiPhoneActivityState>(AI_PHONE_ACTIVITY_STATE);
