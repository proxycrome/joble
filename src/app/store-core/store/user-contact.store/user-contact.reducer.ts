import { createReducer, on } from '@ngrx/store';
import {
  initialUserContactState,
  userContactAdapter,
} from './user-contact.state';
import {
  clearUserContacts,
  fetchUserContacts,
  fetchUserContactsFailure,
  fetchUserContactsSuccess,
} from './user-contact.actions';
import { Update } from '@ngrx/entity';
import { UserContact } from 'src/app/suite/features/shared/models/contact';

export const userContactReducer = createReducer(
  initialUserContactState,
  on(fetchUserContacts, (state) => ({ ...state, loading: true, error: null })),
  on(fetchUserContactsSuccess, (state, { contacts }) => {
    const updates: Update<UserContact>[] = contacts
      .filter((d) => state.entities[d.Id])
      .map((d) => ({ id: d.Id, changes: d }));
    const newContacts = contacts.filter((d) => !state.entities[d.Id]);
    if (updates.length > 0) {
      state = userContactAdapter.updateMany(updates, { ...state });
    }
    return userContactAdapter.addMany(newContacts, {
      ...state,
      loading: false,
    });
  }),
  on(fetchUserContactsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(clearUserContacts, (state) => userContactAdapter.removeAll(state))
);
