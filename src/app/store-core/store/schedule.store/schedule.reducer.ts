import { EntityAdapter, EntityState, createEntityAdapter } from "@ngrx/entity";
import { createFeatureSelector, createReducer, on } from "@ngrx/store";
import { ScheduleModel } from "src/app/suite/features/shared/models/others/schedule.model";
import * as ScheduleActions from './schedule.action';

export interface ScheduleState extends EntityState<ScheduleModel>{
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<ScheduleModel> = createEntityAdapter<ScheduleModel>({
    selectId: (schedule: ScheduleModel) => schedule.Id
});

export const initialScheduleState: ScheduleState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const scheduleReducer = createReducer(
    initialScheduleState,
    on(ScheduleActions.fetchSchedulesSuccess, (state, {result}) => {
        return adapter.setAll(result, {...state, isLoading: false})
    }),
    on(ScheduleActions.fetchSchedulesFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ScheduleActions.addSchedules, (state) => {
        return {...state, isLoading: true }
    }),
    on(ScheduleActions.addSchedulesSuccess, (state, { schedule }) => {
        return adapter.setAll(schedule, {...state, isLoading: true })
    }),
    on(ScheduleActions.addSchedulesFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ScheduleActions.updateSchedulesSuccess, (state, { schedule }) => {
        return adapter.setAll(schedule, {...state, isLoading: true })
    }),
    on(ScheduleActions.updateSchedulesFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ScheduleActions.clearSchedules, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getScheduleState = createFeatureSelector<ScheduleState>('schedule');

export const{
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();