// Angular
import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
// RxJS
import {
  catchError,
  exhaustMap,
  filter,
  map,
  mergeMap,
  switchMap,
  tap,
  withLatestFrom,
} from 'rxjs/operators';
import { defer, Observable, of } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, select, Store } from '@ngrx/store';

import { AppState } from '@store/index';
import * as triggerActions from '@store/trigger.store';
import { TriggerService } from 'src/app/suite/features/shared/services/trigger.service';
import { TriggerModel } from 'src/app/suite/features/shared/models/project/trigger.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Injectable()
export class TriggerEffects {
  delayTime = 700;

  createTriggers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(triggerActions.addTrigger),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ trigger }) =>
        this.trigger$.createTrigger(trigger).pipe(
          map((res: any) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            let trigger: TriggerModel = new TriggerModel();

            // Transform nolonger needed
            // trigger = this.triggerAdapter(res.Data);
            trigger = res.Data;

                         console.log(trigger);


            return triggerActions.addTriggerSuccess({ trigger });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(triggerActions.addTriggerFailure({ err }));
          })
        )
      )
    )
  );


  deleteTrigger$ = createEffect(() =>
    this.actions$.pipe(
      ofType(triggerActions.removeTrigger),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ id }) =>
        this.trigger$.deleteTrigger(id).pipe(
          map((res) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return triggerActions.removeTriggerSuccess({
              success: true,
              message: 'Trigger deleted successfully',
            });
          }),
          catchError((err) => {
            console.log(id);

            this.notifier.updateLoading(false);
            return of(triggerActions.removeTriggerFailure({ err }));
          })
        )
      )
    )
  );

  fetchUserTriggers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(triggerActions.fetchUserTriggers),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ userId }) =>
        this.trigger$.getTriggersByUserId(userId).pipe(
          map((triggers) => {
            this.notifier.updateLoading(false);

            return triggerActions.fetchUserTriggersSuccess({
              triggers,
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(triggerActions.fetchUserTriggersFailure({ err }));
          })
        )
      )
    )
  );

  private returnUrl: string = '';

  constructor(
    private actions$: Actions,
    private trigger$: TriggerService,
    private router: Router,
    private notifier: NotifierService,
    private store: Store<AppState>
  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.returnUrl = event.url;
      }
    });
  }
}
