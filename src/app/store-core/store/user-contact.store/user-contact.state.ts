import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { UserContact } from 'src/app/suite/features/shared/models/contact';

export interface UserContactState extends EntityState<UserContact> {
  loading: boolean;
  error: string | null;
}

export const userContactAdapter = createEntityAdapter<UserContact>({
  selectId: (contact) => contact.Id,
});

export const initialUserContactState =
  userContactAdapter.getInitialState<UserContactState>({
    entities: {},
    error: null,
    ids: [],
    loading: false,
  });

export const USER_CONTACT_STATE_KEY = 'userContacts';

export const userContactFeatureState = createFeatureSelector<UserContactState>(
  USER_CONTACT_STATE_KEY
);
