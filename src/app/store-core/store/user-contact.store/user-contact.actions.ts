import { createAction, props } from '@ngrx/store';
import { UserContact } from 'src/app/suite/features/shared/models/contact';

const SOURCE = '[UserContact]';

export const fetchUserContacts = createAction(
  `${SOURCE} fetch user contacts`,
  props<{ userId: string }>()
);

export const fetchUserContactsSuccess = createAction(
  `${SOURCE} fetch user contacts success`,
  props<{ contacts: UserContact[] }>()
);

export const fetchUserContactsFailure = createAction(
  `${SOURCE} fetch user contacts failure`,
  props<{ error: string }>()
);

export const clearUserContacts = createAction(`${SOURCE} clear user contacts`);
