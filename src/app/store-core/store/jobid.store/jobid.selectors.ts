import { createSelector } from "@ngrx/store";
import { getJobUserState } from "./jobid.reducer";



export const selectJobIdProfile = createSelector(
    getJobUserState, 
    jobidstate => jobidstate?.entities[jobidstate?.ids[0]]
)

export const selectJobIdUser = createSelector(
    getJobUserState, 
    jobidstate => jobidstate?.entities[jobidstate?.ids[0]].user
)