import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { ScheduledMessageModel } from 'src/app/suite/features/shared/models/chat/message-schedule';

const source = '[Scheduled Message/API]';

export const createScheduledMessage = createAction(
  `${source} Create Scheduled Message`,
  props<{ schedule: ScheduledMessageModel }>()
);

export const createScheduledMessageSuccess = createAction(
  `${source} Create Scheduled Message Success`,
  props<{ schedule: ScheduledMessageModel }>()
);

export const createScheduledMessageFailure = createAction(
  `${source} Create Scheduled Message Failed`,
  props<{ err: any }>()
);

export const fetchScheduledMessages = createAction(
  `${source} Fetch Scheduled Messages`
);

export const fetchScheduledMessagesSuccess = createAction(
  `${source} Fetch Scheduled Messages Success`,
  props<{ schedules: ScheduledMessageModel[] }>()
);

export const fetchScheduledMessagesFailure = createAction(
  `${source} Fetch Scheduled Messages Failed`,
  props<{ err: any }>()
);

export const updateScheduledMessage = createAction(
  `${source} Update Scheduled Message`,
  props<{ schedule: ScheduledMessageModel }>()
);

export const updateScheduledMessageSuccess = createAction(
  `${source} Update Scheduled Message Success`,
  props<{ update: Update<ScheduledMessageModel> }>()
);

export const updateScheduledMessageFailure = createAction(
  `${source} Update Scheduled Message Failed`,
  props<{ err: any }>()
);

export const deleteScheduledMessage = createAction(
  `${source} Delete Scheduled Message`,
  props<{ id: string }>()
);

export const deleteScheduledMessageSuccess = createAction(
  `${source} Delete Scheduled Message Success`,
  props<{ id: string }>()
);

export const deleteScheduledMessageFailure = createAction(
  `${source} Delete Scheduled Message Failed`,
  props<{ err: any }>()
);
