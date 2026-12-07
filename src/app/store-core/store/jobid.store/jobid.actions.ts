import { createAction, props } from "@ngrx/store";


export const getUserJobIdProfile = createAction('[User/API] Get Jobid User Profile Details', props<{userId: string}>());

export const getUserJobIdProfileSuccess = createAction('[User/API] Get Jobid User Profile Success', props<{result: any}>());

export const getUserJobIdProfileFailure = createAction('[User/API] Get Jobid User Profile Failed', props<{err: any}>());

export const clearProfile = createAction('[User/API] Clear Jobid User Profile');