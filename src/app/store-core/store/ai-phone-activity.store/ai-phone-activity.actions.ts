import { createAction, props } from '@ngrx/store';
import {
  AiPhoneActivitiesRequest,
  AiPhoneActivity,
} from 'src/app/suite/features/shared/models/ai-agent';

const SOURCE = '[AiPhoneActivity]';

export const fetchAiPhoneActivities = createAction(
  `${SOURCE} fetch AI phone activities`,
  props<{ request: AiPhoneActivitiesRequest }>()
);

export const fetchAiPhoneActivitiesSuccess = createAction(
  `${SOURCE} fetch AI phone activities success`,
  props<{ activities: AiPhoneActivity[]; page: number; pageSize: number }>()
);

export const fetchAiPhoneActivitiesFailure = createAction(
  `${SOURCE} fetch AI phone activities failure`,
  props<{ error: string }>()
);
