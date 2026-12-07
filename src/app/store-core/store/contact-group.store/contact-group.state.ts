import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ContactGroup } from 'src/app/suite/features/shared/models/contact';

export interface ContactGroupState extends EntityState<ContactGroup> {
  loading: boolean;
  error: string | null;
  pageSize: number;
  totalCount: number;
}

export const contactGroupAdapter = createEntityAdapter<ContactGroup>({
  selectId: (contactGroup) => contactGroup.Id,
});

export const initialContactGroupState =
  contactGroupAdapter.getInitialState<ContactGroupState>({
    entities: {},
    error: null,
    ids: [],
    loading: false,
    pageSize: 30,
    totalCount: 0,
  });

export const CONTACT_GROUP_STATE_KEY = 'contactGroups';

export const contactGroupFeatureState =
  createFeatureSelector<ContactGroupState>(CONTACT_GROUP_STATE_KEY);
