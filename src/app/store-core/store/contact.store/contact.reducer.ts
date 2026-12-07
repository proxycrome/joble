import { createReducer, on } from '@ngrx/store';
import { contactAdapter, initialContactState } from './contact.state';
import * as ContactActions from './contact.actions';
import { Update } from '@ngrx/entity';
import { Contact } from 'src/app/suite/features/shared/models/contact';

export const contactReducer = createReducer(
  initialContactState,
  on(ContactActions.fetchUserContacts, (state) => ({
    ...state,
    error: null,
    loading: true,
  })),
  on(ContactActions.fetchUserContactsSuccess, (state, { contacts }) => {
    const updates: Update<Contact>[] = contacts
      .filter((d) => state.entities[d.Id])
      .map((d) => ({ id: d.Id, changes: d }));

    const newContacts = contacts.filter((d) => !state.entities[d.Id]);

    if (updates.length > 0) {
      state = contactAdapter.updateMany(updates, state);
    }
    return contactAdapter.addMany(newContacts, { ...state, loading: false });
  }),
  on(ContactActions.fetchUserContactsFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),
  on(ContactActions.fetchAllContacts, (state) => ({
    ...state,
    error: null,
    loading: true,
  })),
  on(
    ContactActions.fetchAllContactsSuccess,
    (state, { contacts, page, totalCount, totalPages }) => {
      const updates: Update<Contact>[] = contacts
        .filter((d) => state.entities[d.Id])
        .map((d) => ({ id: d.Id, changes: d }));

      const newContacts = contacts.filter((d) => !state.entities[d.Id]);

      if (updates.length > 0) {
        state = contactAdapter.updateMany(updates, state);
      }
      return contactAdapter.addMany(newContacts, {
        ...state,
        loading: false,
        page: newContacts.length > 0 ? page : state.page,
        totalCount,
        totalPages,
      });
    }
  ),
  on(ContactActions.fetchAllContactsFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),
  on(ContactActions.createContact, (state) => ({ ...state, error: null })),
  on(ContactActions.createContactSuccess, (state, { contact }) => {
    return contactAdapter.addOne(contact, { ...state });
  }),
  on(ContactActions.createContactFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(ContactActions.deleteContact, (state) => ({ ...state, error: null })),
  on(ContactActions.deleteContactSuccess, (state, { id }) => {
    return contactAdapter.removeOne(id, { ...state });
  }),
  on(ContactActions.deleteContactFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(ContactActions.clearContacts, (state) => {
    return contactAdapter.removeAll({ ...state });
  }),
  on(ContactActions.updateContact, (state) => ({ ...state, error: null })),
  on(ContactActions.updateContactSuccess, (state, { contact }) => {
    return contactAdapter.updateOne(
      { id: contact.Id, changes: contact },
      { ...state }
    );
  }),
  on(ContactActions.updateContactFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(ContactActions.clearContactError, (state) => ({ ...state, error: null })),
  on(ContactActions.addOrUpdateContacts, (state, { contacts }) => {
    const updates: Update<Contact>[] = contacts
      .filter((d) => state.entities[d.Id])
      .map((d) => ({ id: d.Id, changes: d }));

    const newContacts = contacts.filter((d) => !state.entities[d.Id]);

    if (updates.length > 0) {
      state = contactAdapter.updateMany(updates, state);
    }
    return contactAdapter.addMany(newContacts, {
      ...state,
    });
  }),
  on(ContactActions.addContacts, (state, { contacts }) => {
    return contactAdapter.addMany(contacts, {
      ...state,
      totalCount: state.totalCount + contacts.length,
    });
  }),
  on(ContactActions.setSelectedUserIds, (state, { userIds }) => {
    return {
      ...state,
      selectedUserIds: userIds,
    };
  })
);
