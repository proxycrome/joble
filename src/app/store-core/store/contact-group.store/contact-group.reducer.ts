import { createReducer, on } from '@ngrx/store';
import {
  contactGroupAdapter,
  initialContactGroupState,
} from './contact-group.state';
import {
  addOrUpdateContactGroup,
  clearContactGroups,
  createContactGroup,
  createContactGroupFailure,
  createContactGroupSuccess,
  fetchUserContactGroups,
  fetchUserContactGroupsFailure,
  fetchUserContactGroupsSuccess,
} from './contact-group.actions';
import { Update } from '@ngrx/entity';
import { ContactGroup } from 'src/app/suite/features/shared/models/contact';

export const contactGroupReducer = createReducer(
  initialContactGroupState,
  on(fetchUserContactGroups, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(fetchUserContactGroupsSuccess, (state, { groups, totalCount }) => {
    const updates: Update<ContactGroup>[] = groups
      .filter((d) => state.entities[d.Id])
      .map((d) => ({ id: d.Id, changes: d }));

    const newContactGroups = groups.filter((d) => !state.entities[d.Id]);

    if (updates.length) {
      state = contactGroupAdapter.updateMany(updates, { ...state });
    }
    return contactGroupAdapter.addMany(newContactGroups, {
      ...state,
      loading: false,
      totalCount
    });
  }),
  on(fetchUserContactGroupsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(createContactGroup, (state) => ({ ...state, error: null })),
  on(createContactGroupSuccess, (state, { group }) => {
    return contactGroupAdapter.addOne(group, { ...state });
  }),
  on(createContactGroupFailure, (state, { error }) => ({ ...state, error })),
  on(addOrUpdateContactGroup, (state, { group }) => {
    if (state.entities[group.Id]) {
      return contactGroupAdapter.updateOne(
        { id: group.Id, changes: group },
        { ...state }
      );
    }
    return contactGroupAdapter.addOne(group, { ...state });
  }),
  on(clearContactGroups, (state) => contactGroupAdapter.removeAll(state))
);
