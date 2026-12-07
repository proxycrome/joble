import { createAction, props } from '@ngrx/store';
import {
  ContactGroup,
  CreateContactGroupRequest,
} from 'src/app/suite/features/shared/models/contact';

const SOURCE = '[Contact Group]';
export const fetchUserContactGroups = createAction(
  `${SOURCE} fetch user contact groups`,
  props<{ page: number; pageSize: number }>()
);

export const fetchUserContactGroupsSuccess = createAction(
  `${SOURCE} fetch user contact groups success`,
  props<{ groups: ContactGroup[]; totalCount: number }>()
);

export const fetchUserContactGroupsFailure = createAction(
  `${SOURCE} fetch user contact groups failure`,
  props<{ error: string }>()
);

export const createContactGroup = createAction(
  `${SOURCE} create contact group`,
  props<{ request: CreateContactGroupRequest }>()
);

export const createContactGroupSuccess = createAction(
  `${SOURCE} create contact group success`,
  props<{ group: ContactGroup }>()
);

export const createContactGroupFailure = createAction(
  `${SOURCE} create contact group failure`,
  props<{ error: string }>()
);

export const addOrUpdateContactGroup = createAction(
  `${SOURCE} add or update contact group`,
  props<{ group: ContactGroup }>()
);

export const clearContactGroups = createAction(
  `${SOURCE} clear contact groups`
);
