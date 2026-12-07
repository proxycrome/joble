import { createSelector } from '@ngrx/store';
import { callAdapter, callFeatureState } from './call.state';
import { Call } from 'src/app/suite/features/shared/models/telephony';
import moment from 'moment';
import { ISO_DATE_FORMAT } from 'src/app/suite/features/shared/constants/calendar';

const { selectAll, selectEntities } = callAdapter.getSelectors();

export const selectAllCalls = createSelector(callFeatureState, selectAll);

export const selectCallsToPhoneNumber = (phoneNumber: string) =>
  createSelector(selectAllCalls, (calls) =>
    calls.filter((d) => d.ToNumber === phoneNumber)
  );

export const selectCallsToPhoneNumberGroupByDate = (phoneNumber: string) =>
  createSelector(selectCallsToPhoneNumber(phoneNumber), (calls) => {
    const group: Record<number, Call[]> = {};
    for (const call of calls) {
      const key = moment(call.StartTime).startOf('day').valueOf();
      group[key] = group[key] || [];
      group[key].push(call);
    }
    return group;
  });

export const selectCallEntities = createSelector(
  callFeatureState,
  selectEntities
);

export const selectCallById = (id: string) =>
  createSelector(selectCallEntities, (entities) => entities[id]);
