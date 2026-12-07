import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { ScheduleModel } from 'src/app/suite/features/shared/models/others/schedule.model';
import { sheduleModal } from 'src/app/suite/features/shared/models/project/schedule.model';


export const fetchSchedules = createAction('[Schedule/API] Fetch Schedules', props<{compId: string}>());

export const fetchSchedulesSuccess = createAction('[Schedule/API] Fetch Schedule Success', props<{result: any[]}>())

export const fetchSchedulesFailure = createAction('[Schedule/API] Fetch Schedule Failed', props<{err: any}>())

export const updateSchedule = createAction('[Schedule/API] Update Schedules', props<{ updates: sheduleModal[] }>())

export const updateSchedules = createAction('[Schedule/API] Update Schedules', props<{ updates: Update<sheduleModal>[] }>())

export const updateSchedulesSuccess = createAction('[Schedule/API] Update Schedules Success', props<{ schedule: ScheduleModel[] }>())

export const updateSchedulesFailure = createAction('[Schedule/API] Update Schedules Failed', props<{err: any}>())

export const addSchedules = createAction('[Project/API] Add Schedules', props<{ schedule: sheduleModal[]}>());

export const addSchedulesSuccess = createAction('[Project/API] Add Schedules Success', props<{ schedule: ScheduleModel[]}>());

export const addSchedulesFailure = createAction('[Project/API] Add Schedules Failure', props<{ err: any}>());

export const clearSchedules = createAction('[Project/API] Clear Schedules');
