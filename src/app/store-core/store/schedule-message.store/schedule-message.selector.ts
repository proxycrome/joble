import { createSelector } from '@ngrx/store';
import { getScheduledMessageState, selectAll } from './schedule-message.state';

export const selectIsLoading = createSelector(
  getScheduledMessageState,
  (scheduledMessageState) => scheduledMessageState.isLoading
);

export const selectHasError = createSelector(
  getScheduledMessageState,
  (scheduledMessageState) => scheduledMessageState.hasError
);

export const selectAllScheduledMesages = createSelector(
  getScheduledMessageState,
  selectAll
);
