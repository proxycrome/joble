// NGRX
import { createSelector } from '@ngrx/store';
import {
  selectIds,
  selectEntities,
  selectAll,
  selectTotal,
} from '@store/user.store';
import { getAuthState } from './auth.reducer';

export const selectLoadingStatus = createSelector(
  getAuthState,
  (authState) => authState.isLoading
);

export const selectLoggedInStatus = createSelector(
  getAuthState,
  (authState) => authState.loggedIn
);

export const selectCurrentUser = createSelector(
  getAuthState,
  (authState) => authState.data
);

export const selectCurrentUserData = createSelector(
  getAuthState,
  (authState) => authState.data?.user
);

export const selectError = createSelector(
  getAuthState,
  (authState) => authState.hasError
);

export const selectAccessToken = createSelector(
  getAuthState,
  (authState) => authState.data?.AccessToken
);

export const selectRefreshToken = createSelector(
  getAuthState,
  (authState) => authState.data?.RefreshToken
);

export const selectCurrentUserId = createSelector(
  getAuthState,
  (authState) => authState.data?.Id
);

export const selectCurrentUserCompany = createSelector(
  getAuthState,
  (authState) => authState.data?.userCompany
);

export const selectCurrentUserProfile = createSelector(
  getAuthState,
  (authState) => authState.data?.userProfile
);

export const selectCurrentUserPackages = createSelector(
  getAuthState,
  (authState) => authState.data?.userPermittedApp
);

export const selectCurrentUserPermissions = createSelector(
  getAuthState,
  (authState) => authState.data?.userPermissions
);

export const selectCurrentUserKYCInfo = createSelector(
  getAuthState,
  (authState) => authState.data?.UserKycInfo
);

export const selectCurrentUserType = createSelector(
  getAuthState,
  (authState) => authState.data?.UserType
);

export const selectCurrentUserRole = createSelector(
  getAuthState,
  (authState) => authState.data?.Role
);

export const selectCompanyTwoFactorConfig = createSelector(
  getAuthState,
  (authState) => authState.data?.CompanyTwoFactorSettings
);

export const selectHasAccessToWiki = createSelector(
  getAuthState,
  (state) => state.data?.HasAccessToWiki
);

export const selectIsCurrentUserAdmin = createSelector(
  selectCurrentUserRole,
  (role) => {
    const normalizedRole = role?.toLowerCase();
    return normalizedRole === 'admin' || normalizedRole === 'super admin';
  }
);
