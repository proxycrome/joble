// NGRX
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { NotificationState } from './notification.reducer';
import { NotificationModel } from 'src/app/suite/features/shared/models/others/notification.model';
// import { getNotificationState, NotificationState, selectAll, selectEntities, selectIds, selectTotal } from './notification.reducer';


export const selectNotificationState = createFeatureSelector<NotificationState>('notification');

export const selectAllNotifications = createSelector(
  selectNotificationState,
  (state: NotificationState) => state.notifications
);

export const selectUnreadNotifications = createSelector(
  selectAllNotifications,
  (notifications: NotificationModel[]) => notifications.filter(notification => !notification.IsRead)
);


export const selectUnreadNotificationsCount = createSelector(
  selectAllNotifications,
  (notifications: NotificationModel[]) => notifications.filter(notification => !notification.IsRead).length
);

export const selectNotificationsLoading = createSelector(
  selectNotificationState,
  (state: NotificationState) => state.loading
);

export const selectNotificationsError = createSelector(
  selectNotificationState,
  (state: NotificationState) => state.error
);
