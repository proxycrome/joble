import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  fetchChatActivities,
  fetchChatActivitiesFailure,
  fetchChatActivitiesSuccess,
} from '@store/chat-activity.store';
import { catchError, map, mergeMap, of, tap } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Injectable()
export class ChatActivityEffects {
  delayTime = 1000;

  fetchChatActivities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(fetchChatActivities),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ page, pageNumber, activityType }) =>
        this.chatService.getActivities(page, pageNumber, activityType).pipe(
          map((response) => {
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);
            return fetchChatActivitiesSuccess({
              response: { ...(response || { paginatedActivity: [] }) },
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(
              fetchChatActivitiesFailure({ err: httpErrorMessage(err) })
            );
          })
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private chatService: ChatService,
    private notifier: NotifierService
  ) {}
}
