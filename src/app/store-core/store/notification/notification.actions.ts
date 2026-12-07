import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import { NotificationModel } from 'src/app/suite/features/shared/models/others/notification.model';

export const loadNotifications = createAction('[Notification] Load Notifications');

export const loadNotificationsSuccess = createAction(
  '[Notification] Load Notifications Success',
  props<{ notifications: NotificationModel[] }>()
);

export const loadNotificationsFailure = createAction(
  '[Notification] Load Notifications Failure',
  props<{ error: any }>()
);

export const updateNotification = createAction(
  '[Notification] Update Notification',
  props<{ update: Update<NotificationModel> }>()
);

export const markAsRead = createAction(
  '[Notification] Mark As Read',
  props<{ notificationId: string }>()
);

export const markAsReadSuccess = createAction(
  '[Notification] Mark As Read Success',
  props<{ notificationId: string }>()
);

export const markAsReadFailure = createAction(
  '[Notification] Mark As Read Failure',
  props<{ error: any }>()
);