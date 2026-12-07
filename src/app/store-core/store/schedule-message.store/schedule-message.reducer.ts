import { createReducer, on } from '@ngrx/store';
import {
  initialScheduleMessageState,
  scheduleMessageAdapter,
} from './schedule-message.state';
import * as ScheduledMessageActions from './schedule-message.action';

export const scheduledMessageReducer = createReducer(
  initialScheduleMessageState,
  on(ScheduledMessageActions.createScheduledMessage, (state) => {
    return { ...state, isLoading: true, hasError: null };
  }),
  on(
    ScheduledMessageActions.createScheduledMessageSuccess,
    (state, { schedule }) => {
      const chat = schedule.chatId as any;
      return scheduleMessageAdapter.setOne(
        { ...schedule, chat, chatId: chat.id },
        {
          ...state,
          isLoading: false,
        }
      );
    }
  ),
  on(
    ScheduledMessageActions.createScheduledMessageFailure,
    (state, { err }) => {
      return { ...state, hasError: err, isLoading: false };
    }
  ),
  on(ScheduledMessageActions.updateScheduledMessage, (state, { schedule }) => {
    return { ...state, isLoading: true, hasError: null };
  }),
  on(
    ScheduledMessageActions.updateScheduledMessageSuccess,
    (state, { update }) => {
      return scheduleMessageAdapter.updateOne(update, {
        ...state,
        isLoading: false,
      });
    }
  ),
  on(
    ScheduledMessageActions.updateScheduledMessageFailure,
    (state, { err }) => {
      return { ...state, hasError: err, isLoading: false };
    }
  ),
  on(ScheduledMessageActions.deleteScheduledMessage, (state, { id }) => {
    return scheduleMessageAdapter.removeOne(id, {
      ...state,
      isLoading: true,
      hasError: null,
    });
  }),
  on(ScheduledMessageActions.deleteScheduledMessageSuccess, (state, { id }) => {
    return scheduleMessageAdapter.removeOne(id, {
      ...state,
      isLoading: false,
    });
  }),
  on(
    ScheduledMessageActions.deleteScheduledMessageFailure,
    (state, { err }) => {
      return { ...state, hasError: err, isLoading: false };
    }
  ),
  on(ScheduledMessageActions.fetchScheduledMessages, (state) => {
    return { ...state, isLoading: true, hasError: null };
  }),
  on(
    ScheduledMessageActions.fetchScheduledMessagesSuccess,
    (state, { schedules }) => {
      schedules = schedules || [];
      return scheduleMessageAdapter.setAll(
        schedules.map((d: any) => ({
          ...d,
          chatId: d.chatId?.id,
          chat: d.chatId,
        })),
        {
          ...state,
          isLoading: false,
        }
      );
    }
  ),
  on(
    ScheduledMessageActions.fetchScheduledMessagesFailure,
    (state, { err }) => {
      return { ...state, hasError: err, isLoading: false };
    }
  )
);
