import { createSelector } from '@ngrx/store';
import { getAiSchedulerMessageState, selectAll } from './ai-scheduler-message.state';
import { SchedulerMessage } from 'src/app/suite/features/shared/models/ai-scheduler/scheduler';

const sortMessageInDescOrder = (a: SchedulerMessage, b: SchedulerMessage) => {
  const lastMessageA = new Date(a.timestamp || Date.now()).getTime();
  const lastMessageB = new Date(b.timestamp || Date.now()).getTime();

  return lastMessageB - lastMessageA;
};

const groupMessagesByDate = (messages: SchedulerMessage[]) => {
  const groupedMessages: { [date: string]: SchedulerMessage[] } = {};
  for (const message of messages) {
    const dateKey = new Date(message.timestamp ?? new Date()).toDateString();

    if (!groupedMessages[dateKey]) {
      groupedMessages[dateKey] = [];
    }
    groupedMessages[dateKey].push({ ...message });
  }

  return groupedMessages;
};

// export const selectState = createSelector(
export const selectAiScheduleState = createSelector(
  getAiSchedulerMessageState,
  (state) => state
);
// export const selectAllMessages = createSelector(

export const selectAllSchedulerMessages = createSelector(
  // getAiSchedulerMessageState,
  getAiSchedulerMessageState,
  selectAll
);

// selectAllMessages,
export const selectGroupedMessages = createSelector(
  selectAllSchedulerMessages,
  (messages) => {
    messages = messages.sort(sortMessageInDescOrder);
    return groupMessagesByDate(messages);
  }
);
