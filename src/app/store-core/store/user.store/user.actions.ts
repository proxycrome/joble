import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { UserProfile } from "src/app/suite/features/shared/models/user/profile.model";
import { createUserModel, UserModel } from 'src/app/suite/features/shared/models/user/user.model'

export const fetchUsers = createAction('[User/API] Fetch Users', props<{ page: QueryParamsModel }>());

export const fetchUsersSuccess = createAction('[User/API] Fetch Users Success', props<{ result: QueryResultsModel }>());

export const searchUsers = createAction('[User/API] Search Users', props<{ page: QueryParamsModel }>());

export const userSearchResults = createAction('[User/API] Fetch Users Search Results', props<{ result: QueryResultsModel }>());

export const searchTeamMembers = createAction('[User/API] Search Team Member', props<{ nameParam: string }>());

export const teamMemberSearchResults = createAction('[User/API] Fetch Team Member Search Results', props<{ result: any[] }>());

export const fetchUsersFailure = createAction('[User/API] Fetch Users Failed', props<{ err: any }>());

export const addUser = createAction('[User/API] Add User', props<{ user: createUserModel }>());

export const addUserSuccess = createAction('[User/API] Add User Success', props<{ user: UserModel }>());

export const addUserFailure = createAction('[User/API] Add User Failed', props<{ err: any }>());

export const updateUser = createAction('[User/API] Update User', props<{ update: Update<UserModel> }>());

export const updateUsers = createAction('[User/API] Update Multiple User', props<{ updates: Update<UserModel>[] }>());

export const updateUserSuccess = createAction('[User/API] Update User Success');

export const updateUserFailure = createAction('[User/API] Update User Failed', props<{ err: any }>());

export const removeUser = createAction('[User/API] Remove User', props<{ id: string }>());

export const removeUserSuccess = createAction('[User/API] Remove User Success', props<{ success: boolean, message: string}>());

export const removeUserFailure = createAction('[User/API] Remove User Failed', props<{ err: any }>());

export const removeUsers = createAction('[User/API] Remove Multiple User', props<{ ids: string[] }>());

export const mapUser = createAction('[User/API] Map User', props<{ entityMap: EntityMapOne<UserModel> }>());

export const mapUsers = createAction('[User/API] Map Users', props<{ entityMap: EntityMap<UserModel> }>());

export const deleteUsersByPredicate = createAction('[User/API] Delete Users By Predicate', props<{ predicate: Predicate<UserModel> }>());

export const clearUsers = createAction('[User/API] Clear User');

export const getTenantUsers = createAction('[User/API] Fetch Tenant Users', props<{ tenantId: string }>());

export const getTenantUsersSuccess = createAction('[User/API] Fetch Tenant Users Success', props<{ result: QueryResultsModel }>());

export const getTenantUsersFailure = createAction('[User/API] Fetch Tenant Users Failed', props<{ err: any }>());

export const inviteUser = createAction('[User/API] Invite User', props<{ userData: any }>());

export const inviteUserSuccess = createAction('[User/API] Invite User Success');

export const inviteUserFailure = createAction('[User/API] Invite User Failed', props<{ err: any }>());

export const getLoggedInUser = createAction('[User/API] Get Logged In User Details', props<{userId: string}>());

export const getLoggedInUserSuccess = createAction('[User/API] Get Logged In User Success', props<{result: any}>());

export const getLoggedInUserFailure = createAction('[User/API] Get Logged In User Failed', props<{err: any}>());

export const getUserProfile = createAction('[User/API] Get User Profile Details', props<{userId: string}>());

export const getUserProfileSuccess = createAction('[User/API] Get User Profile Success', props<{result: any}>());

export const getUserProfileFailure = createAction('[User/API] Get User Profile Failed', props<{err: any}>());

export const updateUserProfile = createAction('[User/API] Update User Profile Details', props<{userData: UserProfile, userType: string }>());

export const updateUserProfileSuccess = createAction('[User/API] Update User Profile Success', props<{data: any}>());

export const updateUserProfileFailure = createAction('[User/API] Update User Profile Failed', props<{err: any}>());