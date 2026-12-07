import { createAction, props } from '@ngrx/store';
import { SchedulerMessage } from 'src/app/suite/features/shared/models/ai-scheduler/scheduler';

const ACTION_SOURCE = '[AI SCHEDULER/API]';

export const addAiScheduleMessages = createAction(
  `${ACTION_SOURCE} add messages`,
  props<{ messages: SchedulerMessage[] }>()
);

export const addAiScheduleMessage = createAction(
  `${ACTION_SOURCE} add message`,
  props<{ message: SchedulerMessage }>()
);

export const updateAiScheduleMessage = createAction(
  `${ACTION_SOURCE} update message`,
  props<{ message: SchedulerMessage }>()
);

export const updateBotState = createAction(
  `${ACTION_SOURCE} update bot state`,
  props<{ isStreaming: boolean }>()
);
