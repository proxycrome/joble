import { createFeatureSelector, createReducer, on } from '@ngrx/store';
// import { newNotificationReceived } from './notification.actions';
// Actions
import * as NotificationActions from './notification.actions';
import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { NotificationModel } from 'src/app/suite/features/shared/models/others/notification.model';

export interface NotificationState extends EntityState<NotificationModel>{
  notifications: NotificationModel[];
  loading: boolean;
  error: any;
}

export const adapter: EntityAdapter<NotificationModel> = createEntityAdapter<NotificationModel>({
  selectId: (notification: NotificationModel) => notification.NotificationId
});

export const initialState: NotificationState = adapter.getInitialState({
  notifications: [],
  loading: false,
  error: null
});

export const notificationReducer = createReducer(
  initialState,
  on(NotificationActions.loadNotifications, state => ({ ...state, loading: true })),

  on(NotificationActions.updateNotification, (state, { update }) => {
    return adapter.updateOne(update, { ...state, loading: true,  })
  }),

  on(NotificationActions.loadNotificationsSuccess, (state, { notifications }) => ({
    ...state,
    notifications,
    loading: false
  })),

  on(NotificationActions.loadNotificationsFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false
  })),

  on(NotificationActions.markAsReadSuccess, (state, { notificationId }) => ({
    ...state,
    notifications: state.notifications.map(notification =>
      notification.NotificationId === notificationId
        ? { ...notification, IsRead: true }
        : notification
    )
  }))
);