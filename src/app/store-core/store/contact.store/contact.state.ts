import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { Contact } from 'src/app/suite/features/shared/models/contact';

export interface ContactState extends EntityState<Contact> {
  loading: boolean;
  error: null | string;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  selectedUserIds: string[];
  hasMore: boolean;
}

export const contactAdapter = createEntityAdapter<Contact>({
  selectId: (contact) => contact.Id,
});

export const initialContactState = contactAdapter.getInitialState<ContactState>(
  {
    entities: {},
    error: null,
    ids: [],
    loading: false,
    page: 1,
    pageSize: 30,
    totalCount: 0,
    totalPages: 0,
    selectedUserIds: [],
    hasMore: false,
  }
);

export const CONTACT_STATE_KEY = 'contacts';

export const contactFeatureState =
  createFeatureSelector<ContactState>(CONTACT_STATE_KEY);
