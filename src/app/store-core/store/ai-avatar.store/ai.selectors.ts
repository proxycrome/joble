// NGRX
import { createSelector } from '@ngrx/store';
import { selectIds, selectEntities, selectAll, selectTotal } from '@store/user.store';
import { getAiState } from './ai.reducer';

export const selectLoadingStatus = createSelector(
    getAiState,
    aiState => aiState.isLoading
);

// export const selectDataLoadingStatus = createSelector(
//     getAiState,
//     aiState => aiState.isDataLoaded
// );

// export const selectCurrentUser = createSelector(
//     getAuthState,
//     authState => authState.entities[authState.ids[0]]
// );

export const selectError = createSelector(
    getAiState,
    aiState => aiState.hasError
);

export const selectAvatar = createSelector(
    getAiState,
    aiState => aiState?.data
);

export const selectAvatarName = createSelector(
    getAiState,
    aiState => aiState?.data?.name
);

export const selectAvatarGlass = createSelector(
    getAiState,
    aiState => aiState?.data?.glass?.name
);

export const selectAvatarHairStyle = createSelector(
    getAiState,
    aiState => aiState?.data?.hair?.name
);

export const selectAvatarSkinColor = createSelector(
    getAiState,
    aiState => aiState?.data?.skin_color
);

export const selectAvatarEyeColor = createSelector(
    getAiState,
    aiState => aiState?.data?.eye_color
);

export const selectLoading = createSelector(
    getAiState,
    aiState => aiState.isLoading
  );

export const selectHairStyle = createSelector(
    getAiState,
    aiState => aiState?.hairStyle
);

export const selectGlasses = createSelector(
    getAiState,
    aiState => aiState?.glasses
);
