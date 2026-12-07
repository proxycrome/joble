import { createSelector } from "@ngrx/store";
import { getScheduleState, selectAll } from "./schedule.reducer";


export const selectScheduleById = (id: string) => createSelector(
    getScheduleState,
    scheduleState => scheduleState.entities[id]
)

export const selectAllSchedules = createSelector(getScheduleState, selectAll);