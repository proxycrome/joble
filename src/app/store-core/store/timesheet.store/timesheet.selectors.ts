// NGRX
import { createSelector } from '@ngrx/store';
import { getTimeSheetState, selectAll, selectEntities, selectIds, selectTotal } from './timesheet.reducer';

export const selectLoadingStatus = createSelector(
    getTimeSheetState,
    timesheetState => timesheetState.isLoading
);

export const selectError = createSelector(
    getTimeSheetState,
    timesheetState => timesheetState.hasError
);

export const selectTimeSheetById = (id: string) => createSelector(
    getTimeSheetState,
    timesheetState => timesheetState.entities[id]
);
  
export const selectLatestTimeSheet = createSelector(
    getTimeSheetState,
    timesheetState => timesheetState.entities[timesheetState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getTimeSheetState,
    timesheetState => timesheetState.totalCount
);

export const selectTimeSheetsById = (ids: string[]) => createSelector(
    getTimeSheetState,
    timesheetState => ids.map(id => timesheetState.entities[id])
);
    
export const selectTimeSheetIds = createSelector(getTimeSheetState, selectIds );

export const selectTimeSheetEntities = createSelector(getTimeSheetState, selectEntities ); 
 
export const selectAllTimeSheets = createSelector(getTimeSheetState, selectAll );

export const selectTimeSheetTotal = createSelector(getTimeSheetState, selectTotal );
