import { createSelector } from '@ngrx/store';
import { getMeetingState, meetingAdapter } from './meeting.state';
import moment from 'moment';
import { DateRange } from '@angular/material/datepicker';

const { selectAll, selectEntities } = meetingAdapter.getSelectors();

const isDateWithinRange = (
  date: DateRange<Date | null | undefined>,
  compared: Date | string
) => {
  let startDate = date?.start || moment(new Date()).startOf('day').toDate();
  let endDate = date?.end || moment(startDate).endOf('day').toDate();

  const result =
    moment(compared).isSameOrAfter(startDate, 'hours') &&
    moment(compared).isSameOrBefore(endDate, 'hours');
  return result;
};

const meetingOwnerAndDateFilter = ({
  userId,
  userProfileId,
  creatorId,
  memberIds,
  date,
  selectedDate,
}: {
  userId: string;
  userProfileId?: string;
  memberIds: string[];
  creatorId: string;
  date?: DateRange<Date | null | undefined>;
  selectedDate: string | Date;
}): boolean => {
  const isOwner = creatorId === userId;
  const isMember = userProfileId
    ? memberIds.includes(userId) || memberIds.includes(userProfileId)
    : false;
  let isWithinRange = true;

  if (!(isOwner || isMember)) return false;
  if (date) isWithinRange = isDateWithinRange(date, selectedDate);

  return (isOwner || isMember) && isWithinRange;
};

export const selectAllMeetings = createSelector(getMeetingState, selectAll);

export const selectMeetingEntities = createSelector(
  getMeetingState,
  selectEntities
);

export const selectMeetingById = (id: string) =>
  createSelector(selectMeetingEntities, (entities) => {
    return entities[id];
  });

export const selectMeetingsByUserId = (
  userId: string,
  userProfileId: string,
  date?: DateRange<Date | null | undefined>
) =>
  createSelector(selectAllMeetings, (meetings) => {
    return meetings.filter((meeting) => {
      if ('ExternalMeeting' in meeting) {
        return meetingOwnerAndDateFilter({
          creatorId: meeting.ExternalMeeting.MeetingOwnerId ?? '',
          date,
          selectedDate: meeting.SelectedDateAndTime,
          userId,
          memberIds: [],
        });
      }

      return meetingOwnerAndDateFilter({
        creatorId: meeting.CreatedBy ?? '',
        userProfileId,
        date,
        selectedDate: meeting.StartDate,
        userId,
        memberIds: (meeting.Members ?? []).map((d) => d.Id),
      });
    });
  });

export const selectMeetingsByUsersId = (ids: string[]) =>
  createSelector(selectAllMeetings, (meetings) => {
    const result = meetings.filter((meeting) => {
      if ('ExternalMeeting' in meeting) {
        return ids.some((id) => id === meeting.ExternalMeeting.MeetingOwnerId);
      }
      const isOwner = ids.some((id) => id === meeting.CreatedBy);
      const isMember = false;
      return isOwner;
    });
    return result;
  });

export const selectMeetings = (date: DateRange<Date | null | undefined>) =>
  createSelector(selectAllMeetings, (meetings) => {
    const result = meetings.filter((meeting) => {
      return isDateWithinRange(date, meeting.StartDate!);
    });
    return result;
  });
