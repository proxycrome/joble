import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import {
  BookedExternalMeeting,
  IMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';

export const MEETING_STATE_KEY = 'meetings';

export interface MeetingState
  extends EntityState<IMeeting | BookedExternalMeeting> {
  error: any | null;
  loading: boolean;
}

export const meetingAdapter = createEntityAdapter<
  IMeeting | BookedExternalMeeting
>({
  selectId: (meeting) => {
    if ('ExternalMeeting' in meeting) return meeting.Id;
    if (meeting.fID) return meeting.fID;
    return meeting.Id;
  },
});

export const initialMeetingState: MeetingState = meetingAdapter.getInitialState(
  { error: null, loading: false }
);

export const getMeetingState =
  createFeatureSelector<MeetingState>(MEETING_STATE_KEY);
