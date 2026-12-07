import { AvatarCharacterModel, Glass, Hair, UpdateAvatarCharacterModel } from './../../../suite/features/shared/models/ai-models/avatar-character';
import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";


// export const addUser = createAction('[User/API] Add User', props<{ user: createUserModel }>());

// export const addUserSuccess = createAction('[User/API] Add User Success', props<{ user: UserModel }>());

// export const addUserFailure = createAction('[User/API] Add User Failed', props<{ err: any }>());





// ai actions
export const fetchAvatarCharacter = createAction('[Ai/API] Fetch Avatar Character');

export const fetchAvatarCharacterSuccess = createAction('[Ai/API] Fetch Avatar Character Success', props<{  data: AvatarCharacterModel }>());

export const fetchAvatarCharacterFailure = createAction('[Ai/API] Fetch Avatar Character Failed', props<{ err: any }>());

export const fetchHairStyle = createAction('[Ai/API] Fetch Hairstyle');

export const fetchHairstyleSuccess = createAction('[Ai/API] Fetch Hairstyle Success', props<{ data: Hair }>());

export const fetchHairstyleFailure = createAction('[Ai/API] Fetch Hairstyle Failed', props<{ err: any }>());

export const fetchGlasses = createAction('[Ai/API] Fetch Glasses');

export const fetchGlassesSuccess = createAction('[Ai/API] Fetch Glasses Success', props<{ data: Glass }>());

export const fetchGlassesFailure = createAction('[Ai/API] Fetch Glasses Failed', props<{ err: any }>());

export const updateAvatarCharacter = createAction('[Ai/API] Update Avatar Character', props<{ avatar: FormData }>());

export const updateAvatarCharacterSuccess = createAction('[Ai/API] Update Avatar Character Success');

export const updateAvatarCharacterFailure = createAction('[Ai/API] Update Avatar Character Failed', props<{ err: any }>());
