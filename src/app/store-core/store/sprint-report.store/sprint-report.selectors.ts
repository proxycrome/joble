// NGRX
import { createSelector } from '@ngrx/store';
import { getSprintReportState, selectAll, selectEntities, selectIds, selectTotal } from './sprint-report.reducer';

export const selectLoadingStatus = createSelector(
    getSprintReportState,
    sprintReportState => sprintReportState.isLoading
);

export const selectError = createSelector(
    getSprintReportState,
    sprintReportState => sprintReportState.hasError
);

export const selectSprintReportById = (id: string) => createSelector(
    getSprintReportState,
    sprintReportState => sprintReportState.entities[id]
);
  
export const selectLatestSprintReport = createSelector(
    getSprintReportState,
    sprintReportState => sprintReportState.entities[sprintReportState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getSprintReportState,
    sprintReportState => sprintReportState.totalCount
);

export const selectSprintReportsById = (ids: string[]) => createSelector(
    getSprintReportState,
    sprintReportState => ids.map(id => sprintReportState.entities[id])
);
    
export const selectSprintReportIds = createSelector(getSprintReportState, selectIds );

export const selectSprintReportEntities = createSelector(getSprintReportState, selectEntities ); 
 
export const selectAllSprintReports = createSelector(getSprintReportState, selectAll );

export const selectSprintReportTotal = createSelector(getSprintReportState, selectTotal );
