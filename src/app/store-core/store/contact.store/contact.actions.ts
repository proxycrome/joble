import { createAction, props } from '@ngrx/store';
import {
  Contact,
  CreateContactRequest,
  UpdateContactRequest,
} from 'src/app/suite/features/shared/models/contact';

const SOURCE = '[Contact]';
export const fetchUserContacts = createAction(`${SOURCE} fetch user contacts`);
export const fetchUserContactsSuccess = createAction(
  `${SOURCE} fetch user contacts success`,
  props<{ contacts: Contact[] }>()
);
export const fetchUserContactsFailure = createAction(
  `${SOURCE} fetch user contacts failure`,
  props<{ error: string }>()
);

export const fetchAllContacts = createAction(
  `${SOURCE} fetch all contacts`,
  props<{ page: number; pageSize: number; userIds: string[] }>()
);
export const fetchAllContactsSuccess = createAction(
  `${SOURCE} fetch all contacts success`,
  props<{
    contacts: Contact[];
    page: number;
    totalPages: number;
    totalCount: number;
  }>()
);
export const fetchAllContactsFailure = createAction(
  `${SOURCE} fetch all contacts failure`,
  props<{ error: string }>()
);

export const createContact = createAction(
  `${SOURCE} create contact`,
  props<{ request: any }>()
);
export const createContactSuccess = createAction(
  `${SOURCE} create contact success`,
  props<{ contact: Contact }>()
);
export const createContactFailure = createAction(
  `${SOURCE} create contact failure`,
  props<{ error: string }>()
);

export const addContacts = createAction(
  `${SOURCE} add contacts`,
  props<{ contacts: Contact[] }>()
);

export const deleteContact = createAction(
  `${SOURCE} delete contact`,
  props<{ id: string }>()
);

export const deleteContactSuccess = createAction(
  `${SOURCE} delete contact success`,
  props<{ id: string }>()
);

export const deleteContactFailure = createAction(
  `${SOURCE} delete contact failure`,
  props<{ error: string }>()
);

export const clearContacts = createAction(`${SOURCE} clear contacts`);
export const clearContactError = createAction(`${SOURCE} clear contact error`);

export const updateContact = createAction(
  `${SOURCE} update contact`,
  props<{ request: UpdateContactRequest }>()
);
export const updateContactSuccess = createAction(
  `${SOURCE} update contact success`,
  props<{ contact: Contact }>()
);
export const updateContactFailure = createAction(
  `${SOURCE} update contact failure`,
  props<{ error: string }>()
);

export const addOrUpdateContacts = createAction(
  `${SOURCE} add or update contacts`,
  props<{ contacts: Contact[] }>()
);

export const setSelectedUserIds = createAction(
  `${SOURCE} set selected user ids`,
  props<{ userIds: string[] }>()
);
