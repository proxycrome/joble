//JOBID ADAPTERS

import { EntityState, EntityAdapter, createEntityAdapter } from "@ngrx/entity";
import { createReducer, createFeatureSelector, on } from "@ngrx/store";
import * as JobIdActions from './jobid.actions';

export interface JobIdState extends EntityState<any>{
    success: boolean;
    hasError: string | null
}

export const jobadapter: EntityAdapter<any> = createEntityAdapter<JobIdState>({    
    selectId: (jobiduser: any) => jobiduser.user.job_id
});

export const initialJobIdState: JobIdState = jobadapter.getInitialState({
    success: false,
    hasError: ''
})

export const jobidReducer = createReducer(
    initialJobIdState,
    on(JobIdActions.getUserJobIdProfile, (state) => {
        return {...state, success: true}
    }),
    on(JobIdActions.clearProfile, (state) => {
        return jobadapter.removeAll(state)
    }),
    on(JobIdActions.getUserJobIdProfileSuccess, (state, {result}) => {
        return jobadapter.addOne(result, 
            {...state, success: true}
        )
    }),
)

export const getJobUserState = createFeatureSelector<JobIdState>('jobIdUser');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = jobadapter.getSelectors();
