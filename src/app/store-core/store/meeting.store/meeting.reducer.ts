import { createReducer, on } from '@ngrx/store';
import { initialMeetingState, meetingAdapter } from './meeting.state';
import * as MeetingActions from './meeting.action';
import { Update } from '@ngrx/entity';
import {
  BookedExternalMeeting,
  IMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import moment from 'moment';
const ISO_DATETIME_FORMAT = 'YYYY-MM-DDTHH:mm:ss';

export const meetingReducer = createReducer(
  initialMeetingState,
  on(MeetingActions.createMeeting, (state) => {
    return { ...state, error: null };
  }),
  on(MeetingActions.createMeetingSuccess, (state, { meeting }) => {
    return meetingAdapter.addOne(meeting, { ...state, error: null });
  }),
  on(MeetingActions.createMeetingFailure, (state, { error }) => {
    return { ...state, error };
  }),
  on(MeetingActions.addMeeting, (state, { meeting }) => {
    return meetingAdapter.addOne(meeting, { ...state, error: null });
  }),
  on(MeetingActions.fetchUserMeetings, (state) => {
    return { ...state, loading: true };
  }),
  on(MeetingActions.fetchUserMeetingsSuccess, (state, { meetings }) => {
    const newMeetings: IMeeting[] = [];
    const updates: Update<IMeeting>[] = [];

    for (const meeting of meetings) {
      let StartDate = meeting.StartDate;
      let EndDate = meeting.EndDate;

      if (meeting.SubsequentMeetingDates && meeting.SubsequentMeetingDates[0]) {
        StartDate = meeting.SubsequentMeetingDates[0].SubsequentMeetingDateTime;
        EndDate = moment(StartDate)
          .add(meeting.MeetLength, 'minutes')
          .format(ISO_DATETIME_FORMAT);
      }

      const id = meeting.fID || meeting.Id;
      if ((state.ids as string[]).includes(id)) {
        updates.push({
          id,
          changes: { ...meeting, StartDate, EndDate },
        });
        continue;
      }
      newMeetings.push({ ...meeting, StartDate, EndDate });
    }

    let _state = state;
    if (updates.length > 0) {
      _state = meetingAdapter.updateMany(updates, { ..._state });
    }
    return meetingAdapter.addMany(newMeetings, { ..._state });
  }),
  on(MeetingActions.fetchUserMeetingsFailure, (state, { error }) => {
    return { ...state, error };
  }),

  on(MeetingActions.fetchAllMeetings, (state) => {
    return { ...state, loading: true };
  }),
  on(MeetingActions.fetchAllMeetingsSuccess, (state, { meetings }) => {
    const newMeetings: IMeeting[] = [];
    const updates: Update<IMeeting>[] = [];

    for (const meeting of meetings) {
      const id = meeting.fID || meeting.Id;

      if ((state.ids as string[]).includes(id)) {
        updates.push({
          id,
          changes: { ...meeting },
        });
        continue;
      }
      newMeetings.push({ ...meeting });
    }

    if (updates.length > 0) {
      state = meetingAdapter.updateMany(updates, { ...state });
    }
    return meetingAdapter.addMany(newMeetings, { ...state });
  }),
  on(MeetingActions.fetchAllMeetingsFailure, (state, { error }) => {
    return { ...state, error };
  }),

  on(MeetingActions.fetchBookedExternalMeetings, (state) => {
    return { ...state, loading: true };
  }),
  on(
    MeetingActions.fetchBookedExternalMeetingsSuccess,
    (state, { meetings }) => {
      const newMeetings: BookedExternalMeeting[] = [];
      const updates: Update<BookedExternalMeeting>[] = [];

      for (const meeting of meetings) {
        const selectedDate = moment(meeting.SelectedDateAndTime);
        const StartDate = selectedDate.format(ISO_DATETIME_FORMAT);
        const EndDate = selectedDate
          .add(meeting.DurationInMinutes, 'minutes')
          .format(ISO_DATETIME_FORMAT);

        if ((state.ids as string[]).includes(meeting.Id)) {
          updates.push({
            id: meeting.Id,
            changes: { ...meeting, StartDate, EndDate },
          });
          continue;
        }
        newMeetings.push({ ...meeting, StartDate, EndDate });
      }

      if (updates.length > 0) {
        state = meetingAdapter.updateMany(updates, { ...state });
      }
      return meetingAdapter.addMany(newMeetings, { ...state });
    }
  ),
  on(MeetingActions.fetchBookedExternalMeetingsFailure, (state, { error }) => {
    return { ...state, error };
  }),
  on(MeetingActions.clearMeeting, (state) => {
    return meetingAdapter.removeAll(state);
  }),
  on(MeetingActions.removeMeetingWithinRange, (state, { payload }) => {
    const ids: string[] = [];

    const startDate = moment(payload.dailyDate || payload.startDate);
    const endDate = payload.endDate
      ? moment(payload.endDate)
      : moment(startDate).endOf('days');
    for (const meeting of Object.values(state.entities)) {
      if (!meeting) continue;
      if ('ExternalMeeting' in meeting) continue;
      const isWithinRange =
        startDate.isSameOrBefore(meeting?.StartDate) &&
        endDate.isSameOrAfter(meeting?.EndDate);
      if (isWithinRange) ids.push(meeting.Id);
    }
    return meetingAdapter.removeMany(ids, state);
  }),
  on(MeetingActions.updateMeeting, (state, { update }) => {
    return meetingAdapter.updateOne(update, state);
  })
);
