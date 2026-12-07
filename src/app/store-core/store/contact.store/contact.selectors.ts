import { createSelector } from '@ngrx/store';
import { contactAdapter, contactFeatureState } from './contact.state';
import { Contact } from 'src/app/suite/features/shared/models/contact';

const { selectAll, selectEntities, selectTotal } =
  contactAdapter.getSelectors();

export const selectAllContacts = createSelector(contactFeatureState, selectAll);

export const selectContactEntities = createSelector(
  contactFeatureState,
  selectEntities
);

export const selectContactsGroupedAphabetically = createSelector(
  selectAllContacts,
  (contacts) => {
    const group: { [x: string]: Contact[] } = {};

    for (const contact of contacts) {
      const char = (contact.Name.at(0) ?? '').toUpperCase();
      if (!group[char]) group[char] = [];
      group[char].push(contact);
    }
    return group;
  }
);

export const selectContactById = (id: string) =>
  createSelector(selectContactEntities, (entities) => entities[id]);

export const selectContactsByIds = (ids: string[]) =>
  createSelector(
    selectContactEntities,
    (entities) => ids.map((id) => entities[id]).filter((d) => !!d) as Contact[]
  );

export const selectTotalContacts = createSelector(
  contactFeatureState,
  selectTotal
);

export const selectContactError = createSelector(
  contactFeatureState,
  (state) => state.error
);

export const selectContactUserIds = createSelector(
  contactFeatureState,
  (state) => state.selectedUserIds
);

export const selectContactTotalPages = createSelector(
  contactFeatureState,
  (state) => state.totalPages
);
