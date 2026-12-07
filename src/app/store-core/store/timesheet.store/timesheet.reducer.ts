
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as TimeSheetActions from './timesheet.actions';
// Models
import { TimeSheet } from "src/app/suite/features/shared/models/project/timesheet.model";


export interface TimeSheetState extends EntityState<TimeSheet> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<TimeSheet> = createEntityAdapter<TimeSheet>({
    selectId: (timesheet: TimeSheet) => timesheet.Id
});

export const initialTimeSheetState: TimeSheetState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const timesheetReducer = createReducer(
    initialTimeSheetState,
    // on(TimeSheetActions.fetchTimeSheets, (state) => {
    //     return {...state, isLoading: true }
    // }),
    // on(TimeSheetActions.fetchTimeSheetsSuccess, (state, { result }) => {
    //     return adapter.addMany(result, 
    //         {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    // }),
    // on(TimeSheetActions.fetchTimeSheetsFailure, (state, { err }) => {
    //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    // }),
    on(TimeSheetActions.addTimeSheet, (state) => {
        return {...state, isLoading: true }
    }),
    on(TimeSheetActions.addTimeSheetSuccess, (state, { timesheet }) => {
        return adapter.setAll([timesheet ,...selectAll(state)], {...state, isLoading: false })
        return adapter.addOne(timesheet, {...state, isLoading: false })
    }),
    on(TimeSheetActions.addTimeSheetFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TimeSheetActions.updateTimeSheet, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(TimeSheetActions.updateTimeSheets, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(TimeSheetActions.updateTimeSheetSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TimeSheetActions.updateTimeSheetFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TimeSheetActions.removeTimeSheet, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(TimeSheetActions.removeTimeSheets, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(TimeSheetActions.removeTimeSheetSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TimeSheetActions.mapTimeSheet, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(TimeSheetActions.mapTimeSheets, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(TimeSheetActions.clearTimeSheets, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getTimeSheetState = createFeatureSelector<TimeSheetState>('timesheet');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();