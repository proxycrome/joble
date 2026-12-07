// NGRX
import { createSelector } from '@ngrx/store';
import { getProjectReportState, selectAll, selectEntities, selectIds, selectTotal } from './project-report.reducer';

export const selectLoadingStatus = createSelector(
    getProjectReportState,
    projectReportState => projectReportState.isLoading
);

export const selectError = createSelector(
    getProjectReportState,
    projectReportState => projectReportState.hasError
);

export const selectProjectReportById = (id: string) => createSelector(
    getProjectReportState,
    projectReportState => projectReportState.entities[id]
);
  
export const selectLatestProjectReport = createSelector(
    getProjectReportState,
    projectReportState => projectReportState.entities[projectReportState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getProjectReportState,
    projectReportState => projectReportState.totalCount
);

export const selectProjectReportsById = (ids: string[]) => createSelector(
    getProjectReportState,
    projectReportState => ids.map(id => projectReportState.entities[id])
);
    
export const selectProjectReportIds = createSelector(getProjectReportState, selectIds );

export const selectProjectReportEntities = createSelector(getProjectReportState, selectEntities ); 
 
export const selectAllProjectReports = createSelector(getProjectReportState, selectAll );

export const selectProjectReportTotal = createSelector(getProjectReportState, selectTotal );
