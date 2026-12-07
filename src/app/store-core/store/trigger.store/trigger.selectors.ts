// NGRX
import { createSelector } from '@ngrx/store';
import { getTriggerState, selectAll, selectEntities, selectIds, selectTotal } from './trigger.reducer';

export const selectLoadingStatus = createSelector(
    getTriggerState,
    triggerState => triggerState.isLoading
);

export const selectError = createSelector(
    getTriggerState,
    triggerState => triggerState.hasError
);

export const selectTriggerById = (id: string) => createSelector(
    getTriggerState,
    triggerState => triggerState.entities[id]
);
  
export const selectLatestTrigger = createSelector(
    getTriggerState,
    triggerState => triggerState.entities[triggerState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getTriggerState,
    triggerState => triggerState.totalCount
);

export const selectTriggersById = (ids: string[]) => createSelector(
    getTriggerState,
    triggerState => ids.map(id => triggerState.entities[id])
);
    
export const selectTriggerIds = createSelector(getTriggerState, selectIds );

export const selectTriggerEntities = createSelector(getTriggerState, selectEntities ); 
 
export const selectAllTriggers = createSelector(getTriggerState, selectAll );

export const selectTriggerTotal = createSelector(getTriggerState, selectTotal );
