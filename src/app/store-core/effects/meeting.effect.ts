import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as MeetingStore from '@store/meeting.store';
import moment from 'moment';
import { catchError, map, mergeMap, of, tap } from 'rxjs';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { IMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Injectable()
export class MeetingEffects {
  createMeeting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MeetingStore.createMeeting),
      //   tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ payload }) =>
        this.meetingService.addMeeting(payload).pipe(
          map((response) => {
            this.notifier.updateLoading(false);
            return MeetingStore.createMeetingSuccess({ meeting: response });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);

            return of(
              MeetingStore.createMeetingFailure({
                error: httpErrorMessage(err),
              })
            );
          })
        )
      )
    )
  );

  fetchUserMeetings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MeetingStore.fetchUserMeetings),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ userId, payload }) =>
        this.meetingService.getMeetings(userId, payload).pipe(
          map((response) => {
            this.notifier.updateLoading(false);
            this.store.dispatch(
              MeetingStore.removeMeetingWithinRange({ payload })
            );
            return MeetingStore.fetchUserMeetingsSuccess({
              meetings: this.normalizeMeetings(response),
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);

            return of(
              MeetingStore.fetchUserMeetingsFailure({
                error: httpErrorMessage(err),
              })
            );
          })
        )
      )
    )
  );

  fetchBookedExternalMeetings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MeetingStore.fetchBookedExternalMeetings),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ userId }) =>
        this.meetingService.getBookedExternalMeetingByUserid(userId).pipe(
          map((response) => {
            this.notifier.updateLoading(false);

            return MeetingStore.fetchBookedExternalMeetingsSuccess({
              meetings: response.Data || [],
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);

            return of(
              MeetingStore.fetchBookedExternalMeetingsFailure({
                error: httpErrorMessage(err),
              })
            );
          })
        )
      )
    )
  );

  fetchAllMeetings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MeetingStore.fetchAllMeetings),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ userIds, userId, payload }) =>
        this.meetingService.getAllMeetings(userId, userIds, payload).pipe(
          map((response) => {
            this.notifier.updateLoading(false);
            this.store.dispatch(
              MeetingStore.removeMeetingWithinRange({ payload })
            );
            return MeetingStore.fetchAllMeetingsSuccess({
              meetings: this.normalizeMeetings(response),
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(
              MeetingStore.fetchAllMeetingsFailure({
                error: httpErrorMessage(err),
              })
            );
          })
        )
      )
    )
  );

  normalizeMeetings(response: IMeeting[]) {
    const meetings: IMeeting[] = [];
    for (const meeting of response) {
      if (
        Array.isArray(meeting.SubsequentMeetingDates) &&
        meeting.SubsequentMeetingDates.length > 0
      ) {
        for (const meetingDate of meeting.SubsequentMeetingDates) {
          const StartDate = meetingDate.SubsequentMeetingDateTime;
          const EndDate = moment(StartDate)
            .add(meeting.MeetLength, 'minutes')
            .format(ISO_DATETIME_FORMAT);
          const EndTime = EndDate;
          // const timestamp = new Date(StartDate).getTime();

          meetings.push({
            ...meeting,
            EndDate,
            EndTime,
            StartDate,
            SubsequentMeetingDates: [meetingDate],
            fID: meetingDate.Id,
          });
        }
      } else {
        // const timestamp = new Date(meeting.StartDate).getTime();
        meetings.push({
          ...meeting,
          fID: meeting.Id,
        });
      }
    }
    return meetings;
  }

  constructor(
    private actions$: Actions,
    private store: Store,
    private notifier: NotifierService,
    private meetingService: MeetingService
  ) {}
}
