// Angular
import { Injectable } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
// RxJS
import { catchError, map, mergeMap, tap, } from 'rxjs/operators';
import { of } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import { AppState } from "@store/index";
import * as activityLogActions from '@store/activity-log.store';
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";
import { ActivityLogService } from 'src/app/suite/features/shared/services/activity-log.service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';


@Injectable()
export class ActivityLogEffects {
    delayTime = 700;

    loadActivityLogs$ = createEffect(() => 
        this.actions$.pipe(
            ofType(activityLogActions.fetchActivityLogs),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ activityFilters }) =>
                this.log$.fetchActivityLogs(activityFilters).pipe(
                    map((res) => {
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                       return activityLogActions.fetchActivityLogsSuccess({ result: res.Data })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(activityLogActions.fetchActivityLogsFailure({ err }))})
                    )
                )
            )
    );

    activityLogSettings$ = createEffect(() => 
        this.actions$.pipe(
            ofType(activityLogActions.activityLogSettings),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ setting }) =>
                this.log$.activityLogsSettings(setting).pipe(
                    map((res) => {
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                       return activityLogActions.activityLogSettingsSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(activityLogActions.activityLogSettingsFailure({ err: httpErrorMessage(err) }))})
                    )
                )
            )
    );

    activityLogSettingsPerTeam$ = createEffect(() => 
        this.actions$.pipe(
            ofType(activityLogActions.activityLogSettingsPerTeam),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ setting }) =>
                this.log$.activityLogsSettingsPerTeam(setting).pipe(
                    map((res) => {
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                       return activityLogActions.activityLogSettingsPerTeamSuccess()
                    }),
                    catchError(err => {
                         console.log(err);
                        this.notifier.updateLoading(false);
                        return of(activityLogActions.activityLogSettingsPerTeamFailure({ err: httpErrorMessage(err) }))})
                    )
                )
            )
    );


    private returnUrl: string = '';
  
    constructor(
        private actions$: Actions,
        private log$: ActivityLogService,
        private router: Router,
        private notifier: NotifierService,
        private store: Store<AppState>) { 
            this.router.events.subscribe(event => {
                if (event instanceof NavigationEnd) {
                this.returnUrl = event.url;
                }
            });
        }
}
