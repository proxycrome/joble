import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import {
  BookedExternalMeeting,
  IMeeting,
  IMeetingQueryParam,
} from 'src/app/suite/features/shared/models/project/meeting.model';

const ACTION_SOURCE = `[MEETING/API]`;

export const createMeeting = createAction(
  `${ACTION_SOURCE} create meeting`,
  props<{ payload: any }>()
);

export const createMeetingSuccess = createAction(
  `${ACTION_SOURCE} create meeting success`,
  props<{ meeting: IMeeting }>()
);

export const createMeetingFailure = createAction(
  `${ACTION_SOURCE} create meeting failure`,
  props<{ error: any }>()
);

export const fetchUserMeetings = createAction(
  `${ACTION_SOURCE} fetch user meetings`,
  props<{ userId: string; payload: IMeetingQueryParam }>()
);

export const fetchUserMeetingsSuccess = createAction(
  `${ACTION_SOURCE} fetch user meetings success`,
  props<{ meetings: IMeeting[] }>()
);

export const fetchUserMeetingsFailure = createAction(
  `${ACTION_SOURCE} fetch user meetings failure`,
  props<{ error: any }>()
);

export const fetchBookedExternalMeetings = createAction(
  `${ACTION_SOURCE} fetch booked external meetings`,
  props<{ userId: string }>()
);

export const fetchBookedExternalMeetingsSuccess = createAction(
  `${ACTION_SOURCE} fetch booked external meetings success`,
  props<{ meetings: BookedExternalMeeting[] }>()
);

export const fetchBookedExternalMeetingsFailure = createAction(
  `${ACTION_SOURCE} fetch booked external meetings failure`,
  props<{ error: any }>()
);

export const fetchAllMeetings = createAction(
  `${ACTION_SOURCE} fetch all meetings`,
  props<{ userId: string; userIds: string[]; payload: IMeetingQueryParam }>()
);

export const fetchAllMeetingsSuccess = createAction(
  `${ACTION_SOURCE} fetch all meetings success`,
  props<{ meetings: IMeeting[] }>()
);

export const fetchAllMeetingsFailure = createAction(
  `${ACTION_SOURCE} fetch all meetings failure`,
  props<{ error: any }>()
);

export const addMeeting = createAction(
  `${ACTION_SOURCE} add meeting`,
  props<{ meeting: IMeeting }>()
);

export const updateMeeting = createAction(
  `${ACTION_SOURCE} update meeting`,
  props<{ update: Update<IMeeting> }>()
);

export const clearMeeting = createAction(
  `${ACTION_SOURCE} remove all meetings`
);

export const removeMeetingWithinRange = createAction(
  `${ACTION_SOURCE} remove all meetings with a specific range`,
  props<{ payload: IMeetingQueryParam }>()
);
