import { createAction, props } from '@ngrx/store';
import {
  Call,
  CallHistoryRequest,
} from 'src/app/suite/features/shared/models/telephony';

const SOURCE = '[Call]';

export const fetchCalls = createAction(
  `${SOURCE} Fetch calls`,
  props<{ request: CallHistoryRequest }>()
);

export const fetchCallsSuccess = createAction(
  `${SOURCE} Fetch calls success`,
  props<{ calls: Call[] }>()
);

export const fetchCallsFailure = createAction(
  `${SOURCE} Fetch calls failure`,
  props<{ error: string }>()
);
