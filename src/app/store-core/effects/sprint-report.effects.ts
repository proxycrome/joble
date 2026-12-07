// Angular
import { Injectable } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
// RxJS
import { catchError, exhaustMap, filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { defer, Observable, of } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, select, Store } from '@ngrx/store';

import { AppState } from "@store/index";
import * as sprintReportActions from '@store/sprint-report.store';
import { ReportService } from "src/app/suite/features/shared/services/report.service";
import { SprintReportModel } from "src/app/suite/features/shared/models/project/sprint.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";


@Injectable()
export class SprintReportEffects {
    delayTime = 700;

    loadSprintReports$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintReportActions.fetchSprintReports),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(() =>
                this.report$.fetchSprintReports({pageNumber: 1, pageSize: 10}).pipe(
                    map((res) => {
                         console.log(res);
                           return sprintReportActions.fetchSprintReportsSuccess({ result: res.Data })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintReportActions.fetchSprintReportsFailure({ err }))})
                    )
                )
            )
    );

    loadReportsBySprintId$ = createEffect(() => 
    this.actions$.pipe(
        ofType(sprintReportActions.fetchSprintReportsBySprintId),
        tap(() => this.notifier.updateLoading(true)),
        mergeMap(({ sprintId }) =>
            this.report$.sprintReportDetails(sprintId).pipe(
                map((res) => {
                     console.log(res);

                    setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                   return sprintReportActions.fetchSprintReportsBySprintIdSuccess({ result: res.Data ?? new SprintReportModel() })
                }),
                catchError(err => {
                    this.notifier.updateLoading(false);
                    return of(sprintReportActions.fetchSprintReportsBySprintIdFailure({ err }))
                }))
            )
        )
);

    deleteSprintReport$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintReportActions.removeSprintReport),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ id }) =>
                this.report$.deleteSprintReport(id).pipe(
                    map((res) => {
                        
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                       return sprintReportActions.removeSprintReportSuccess({ success: true, message: 'Sprint Report deleted successfully' })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintReportActions.removeSprintReportFailure({ err }))
                    }))
                )
            )
    );

    private returnUrl: string = '';
  
    constructor(
        private actions$: Actions,
        private report$: ReportService,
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