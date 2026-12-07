import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  fetchAiPhoneActivities,
  fetchAiPhoneActivitiesFailure,
  fetchAiPhoneActivitiesSuccess,
} from '@store/ai-phone-activity.store';
import { catchError, finalize, map, mergeMap, of } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { AiPhoneAgentService } from 'src/app/suite/features/shared/services/ai-phone-agent.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Injectable()
export class AiPhoneActivityEffects {
  $fetchAiPhoneActivities = createEffect(() =>
    this.actions$.pipe(
      ofType(fetchAiPhoneActivities),
      mergeMap(({ request }) => {
        this.notifier.loading.next(true);
        return this.aiPhoneAgentService.getBritneyActivityLog(request).pipe(
          finalize(() => this.notifier.loading.next(false)),
          map((response) =>
            fetchAiPhoneActivitiesSuccess({
              activities: response.Data.Activities,
              page: request.PageNumber,
              pageSize: request.PageSize,
            })
          ),
          catchError((error) =>
            of(
              fetchAiPhoneActivitiesFailure({ error: httpErrorMessage(error) })
            )
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly aiPhoneAgentService: AiPhoneAgentService,
    private readonly notifier: NotifierService
  ) {}
}
