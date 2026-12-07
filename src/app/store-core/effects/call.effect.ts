import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  fetchCalls,
  fetchCallsFailure,
  fetchCallsSuccess,
} from '@store/call.store';
import { catchError, map, mergeMap, of } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { TelephonyService } from 'src/app/suite/features/shared/services/telephony.service';

@Injectable()
export class CallEffects {
  $fetchCalls = createEffect(() =>
    this.actions.pipe(
      ofType(fetchCalls),
      mergeMap(({ request }) => {
        return this.telephonyService.getCallHistory(request).pipe(
          map((response) => {
            return fetchCallsSuccess({ calls: response.Data });
          }),
          catchError((error) =>
            of(fetchCallsFailure({ error: httpErrorMessage(error) }))
          )
        );
      })
    )
  );

  constructor(
    private readonly actions: Actions,
    private readonly telephonyService: TelephonyService
  ) {}
}
