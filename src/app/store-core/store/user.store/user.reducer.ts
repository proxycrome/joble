
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as UserActions from './user.actions';
// Models
import { UserModel } from "src/app/suite/features/shared/models/user/user.model";


export interface UserState extends EntityState<UserModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<UserModel> = createEntityAdapter<UserModel>({
    selectId: (user: UserModel) => user.Id
});

export const initialUserState: UserState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const userReducer = createReducer(
    initialUserState,
    on(UserActions.fetchUsers, (state) => {
        return {...state, isLoading: true }
    }),
    on(UserActions.fetchUsersSuccess, (state, { result }) => {
        return adapter.addMany(result.items, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null, 
                totalCount: result.totalCount, pageSize: result.pageSize, pageNumber: result.pageNumber   })
    }),
    on(UserActions.fetchUsersFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(UserActions.addUser, (state) => {
        return {...state, isLoading: true }
    }),
    on(UserActions.addUserSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(UserActions.addUserFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(UserActions.updateUser, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(UserActions.updateUsers, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(UserActions.updateUserSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(UserActions.updateUserFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(UserActions.removeUser, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(UserActions.removeUsers, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(UserActions.removeUserSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(UserActions.mapUser, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(UserActions.mapUsers, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(UserActions.clearUsers, (state ) => {
        return adapter.removeAll({...state});
    }),
    
    //for retrieving logged in user
    on(UserActions.getLoggedInUser, (state) => {
        return {...state, isLoading: true}
    }),
    on(UserActions.getLoggedInUserSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(UserActions.getLoggedInUserFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
);

export const getUserState = createFeatureSelector<UserState>('user');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();
