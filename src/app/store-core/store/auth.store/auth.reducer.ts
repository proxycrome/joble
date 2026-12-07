
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as AuthActions from './auth.actions';
// Models
import { UnemployedUserModel, UserModel } from "src/app/suite/features/shared/models/user/user.model";


export interface CurrentUserState {
    data?: UserModel | null;
    isLoading: boolean;
    loggedIn: boolean;
    hasError: string | null;
}

// export const adapter: EntityAdapter<UserModel> = createEntityAdapter<UserModel>({
//     selectId: (user: UserModel) => user.Id
// });

export const initialCurrentUserState: CurrentUserState = {
    data: null,//new UserModel,
    isLoading: false,
    loggedIn: false,
    hasError: null,
};

export const authReducer = createReducer(
    initialCurrentUserState,
    on(AuthActions.loginUser, (state) => {
        return {...state, isLoading: true};
    }),
    on(AuthActions.loginSuccess, (state, { user }) => {
        return ({...state, data: user,  isLoading: false, loggedIn: true, hasError: null })
    }),
    // on(AuthActions.updateLogin, (state, { update }) => {
    //     return adapter.updateOne(update, {...state, isLoading: false})
    // }),
    on(AuthActions.refreshToken, (state) => {
        return ({...state})
    }),
    on(AuthActions.loginFailed, (state, { err }) => {
        return {...state, isLoading: false, loggedIn: false, hasError: err}
    }),
    on(AuthActions.logoutUser, (state) => {
        return ({...state, loggedIn: false});
    }),
    // on(AuthActions.initializeTenantReg, (state) => {
    //     return {...state, isLoading: true};
    // }),
    // on(AuthActions.initTenantRegSuccess, (state) => {
    //     return {...state, isLoading: false, loggedIn: true, hasError: null }
    // }),
    on(AuthActions.loginFailed, (state, { err }) => {
        return {...state, isLoading: false, loggedIn: false, hasError: err}
    }),
    // on(AuthActions.registerTenant, (state) => {
    //     return {...state, isLoading: true};
    // }),
    // on(AuthActions.registerTenantSuccess, (state) => {
    //     return {...state, isLoading: false, loggedIn: true, hasError: null }
    // }),
    // on(AuthActions.registerTenantFailure, (state, { err }) => {
    //     return {...state, isLoading: false, loggedIn: false, hasError: err}
    // }),
);

export const getAuthState = createFeatureSelector<CurrentUserState>('currentUser');

// export interface UnemployedUserState extends EntityState<UnemployedUserModel> {
//     isLoading: boolean;
//     loggedIn: boolean;
//     hasError: string | null;
// }

// export const unemployedAdapter: EntityAdapter<UnemployedUserModel> = createEntityAdapter<UnemployedUserModel>({
//     selectId: (user: UnemployedUserModel) => user.Id
// });

// export const unemployedInitialCurrentUserState: UnemployedUserState = adapter.getInitialState({
//     isLoading: false,
//     loggedIn: false,
//     hasError: null,
// });

// export const UnemployedAuthReducer = createReducer(
//   unemployedInitialCurrentUserState,
//   on(AuthActions.unemployedLoginUser, (state) => {
//       return {...state, isLoading: true};
//   }),
//   on(AuthActions.unemployedLoginSuccess, (state, { user }) => {
//       return unemployedAdapter.addOne(user, {...state, isLoading: false, loggedIn: true, hasError: null })
//   }),
//   on(AuthActions.unemployedLoginFailed, (state, { err }) => {
//       return {...state, isLoading: false, loggedIn: false, hasError: err}
//   }),
//   on(AuthActions.logoutUser, (state) => {
//       return unemployedAdapter.removeAll({...state, loggedIn: false});
//   }),
//   on(AuthActions.initializeUnemployedReg, (state) => {
//       return {...state, isLoading: true};
//   }),
//   on(AuthActions.initUnemployedRegSuccess, (state) => {
//       return {...state, isLoading: false, loggedIn: true, hasError: null }
//   }),
//   on(AuthActions.unemployedLoginFailed, (state, { err }) => {
//       return {...state, isLoading: false, loggedIn: false, hasError: err}
//   }),
//   on(AuthActions.registerUnemployed, (state) => {
//       return {...state, isLoading: true};
//   }),
//   on(AuthActions.registerUnemployedSuccess, (state) => {
//       return {...state, isLoading: false, loggedIn: true, hasError: null }
//   }),
//   on(AuthActions.registerUnemployedFailure, (state, { err }) => {
//       return {...state, isLoading: false, loggedIn: false, hasError: err}
//   }),
// );

// export const getUnemployedAuthState = createFeatureSelector<UnemployedUserState>('unemployedUser');





// get the selectors
// const {
//   selectIds,
//   selectEntities,
//   selectAll,
//   selectTotal,
// } = adapter.getSelectors();

// select the array of user ids
// export const selectUserIds = selectIds;

// select the dictionary of user entities
// export const selectUserEntities = selectEntities;

// select the array of users
// export const selectAllUsers = selectAll;

// select the total user count
// export const selectUserTotal = selectTotal;
