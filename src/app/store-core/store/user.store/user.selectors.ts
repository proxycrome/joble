// NGRX
import { createSelector } from '@ngrx/store';
import { getUserState, selectAll, selectEntities, selectIds, selectTotal } from './user.reducer';

export const selectLoadingStatus = createSelector(
    getUserState,
    userState => userState.isLoading
);

export const selectError = createSelector(
    getUserState,
    userState => userState.hasError
);


export const getUserData = createSelector(
    getUserState,
    userState => userState
);

export const getUserDetail = createSelector(
    getUserState,
    userState => userState
);

export const selectUserIds = createSelector(getUserState, selectIds);

export const selectUserEntities = createSelector(getUserState, selectEntities);

export const selectAllUsers = createSelector(getUserState, selectAll);

export const selectUserTotal = createSelector(getUserState, selectTotal);