// NGRX
import { createSelector } from '@ngrx/store';
import { getActivityLogState, selectAll, selectEntities, selectIds, selectTotal } from './activity-log.reducer';

export const selectLoadingStatus = createSelector(
    getActivityLogState,
    activityLogState => activityLogState.isLoading
);

export const selectError = createSelector(
    getActivityLogState,
    activityLogState => activityLogState.hasError
);

export const selectActivityLogById = (id: string) => createSelector(
    getActivityLogState,
    activityLogState => activityLogState.entities[id]
);
  
export const selectLatestActivityLog = createSelector(
    getActivityLogState,
    activityLogState => activityLogState.entities[activityLogState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getActivityLogState,
    activityLogState => activityLogState.totalCount
);

export const selectActivityLogsById = (ids: string[]) => createSelector(
    getActivityLogState,
    activityLogState => ids.map(id => activityLogState.entities[id])
);
    
export const selectActivityLogIds = createSelector(getActivityLogState, selectIds );

export const selectActivityLogEntities = createSelector(getActivityLogState, selectEntities ); 
 
export const selectAllActivityLogs = createSelector(getActivityLogState, selectAll );

export const selectActivityLogTotal = createSelector(getActivityLogState, selectTotal );
