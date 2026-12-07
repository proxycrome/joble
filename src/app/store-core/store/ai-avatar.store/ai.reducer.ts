import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import {
  EntityState,
  EntityAdapter,
  createEntityAdapter,
  Update,
} from '@ngrx/entity';

import * as AiActions from './ai.actions';
import {
  AvatarCharacterModel,
  Glass,
  Hair,
} from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import { environment } from 'src/environments/environments';

export interface AiState {
  data: AvatarCharacterModel | null;
  isLoading: boolean;
  hasError: string | null;
  hairStyle: Hair | null;
  glasses: Glass | null;
}

export const adapter: EntityAdapter<AvatarCharacterModel> =
  createEntityAdapter<AvatarCharacterModel>({
    selectId: (avatar: AvatarCharacterModel) => avatar.id,
  });

export const initialAiState: AiState = adapter.getInitialState({
  data: {
    name: 'Britney',
    image_url: `${environment.assetsImagesBaseUrl}ai-britney.png`,
  },
  isLoading: false,
  hasError: null,
  hairStyle: null,
  glasses: null,
});

export const aiReducer = createReducer(
  initialAiState,

  on(AiActions.fetchAvatarCharacter, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AiActions.fetchAvatarCharacterSuccess, (state, { data }) => ({
    ...state,
    data: data,
    loading: false,
    error: null,
  })),
  on(AiActions.fetchAvatarCharacterFailure, (state, { err }) => ({
    ...state,
    loading: false,
    error: err,
  })),
  on(AiActions.fetchHairStyle, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AiActions.fetchHairstyleSuccess, (state, { data }) => ({
    ...state,
    data: data,
    loading: false,
    error: null,
  })),
  on(AiActions.fetchHairstyleFailure, (state, { err }) => ({
    ...state,
    loading: false,
    error: err,
  })),
  on(AiActions.fetchGlasses, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AiActions.fetchGlassesSuccess, (state, { data }) => ({
    ...state,
    data: data,
    loading: false,
    error: null,
  })),
  on(AiActions.fetchHairstyleFailure, (state, { err }) => ({
    ...state,
    loading: false,
    error: err,
  })),
  on(AiActions.updateAvatarCharacter, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AiActions.updateAvatarCharacterSuccess, (state) => ({
    ...state,
    loading: false,
    error: null,
  })),
  on(AiActions.updateAvatarCharacterFailure, (state, { err }) => ({
    ...state,
    loading: false,
    error: err,
  }))
);

export const getAiState = createFeatureSelector<AiState>('avatar');

export const { selectAll, selectEntities, selectIds, selectTotal } =
  adapter.getSelectors();
