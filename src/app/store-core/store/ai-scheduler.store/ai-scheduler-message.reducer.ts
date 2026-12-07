import { createReducer, on } from '@ngrx/store';
import {
  aiSchedulerMessageAdapter,
  initialAiSchedulerState,
  selectAll,
} from './ai-scheduler-message.state';
import * as AiSchedulerMessageActions from './ai-scheduler-message.action';
import { Update } from '@ngrx/entity';
import { SchedulerMessage } from 'src/app/suite/features/shared/models/ai-scheduler/scheduler';
import * as moment from 'moment';

export const aiSchedulerMessageReducer = createReducer(
  initialAiSchedulerState,


  on(AiSchedulerMessageActions.addAiScheduleMessages, (state, { messages }) => {
    return aiSchedulerMessageAdapter.addMany(messages, { ...state });
  }),


  on(AiSchedulerMessageActions.addAiScheduleMessage, (state, { message }) => {
    if (message.message) {
      const timestamp = moment(message.timestamp)
        .local()
        .format('YYYY-MM-DD HH:mm:ss');
      const newMessage = { ...message, timestamp };
      return aiSchedulerMessageAdapter.setAll([newMessage, ...selectAll(state)], {
        ...state, isStreaming: false
      });
    }
    return { ...state, isStreaming: false };
  }),


  // on(AiSchedulerMessageActions.updateAiScheduleMessage, (state, { message }) => {
  //   if (message.message) {
  //     const messageId = message.message_id!;
  //     const oldMessage = state.entities[messageId];

  //     if (oldMessage) {
  //       const update: Update<SchedulerMessage> = {
  //         changes: {
  //           ...message,
  //           message: `${oldMessage.message}${message.message}`,
  //         },
  //         id: messageId,
  //       };
  //       return aiSchedulerMessageAdapter.updateOne(update, {
  //         ...state,
  //         isStreaming: true,
  //       });
  //     }

  //     return aiSchedulerMessageAdapter.setAll([message, ...selectAll(state)], {
  //       ...state,
  //     });
  //   }
  //   return { ...state, isStreaming: false };
  // }),


  on(AiSchedulerMessageActions.updateBotState, (state, { isStreaming }) => {
    return { ...state, isStreaming };
  })
);
