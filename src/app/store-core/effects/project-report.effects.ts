import { fetchProjectReportsByProjectId } from './../store/project-report.store/project-report.actions';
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
import * as projectReportActions from '@store/project-report.store';
import { ReportService } from "src/app/suite/features/shared/services/report.service";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";
import { ProjectReportModel } from 'src/app/suite/features/shared/models/project/project.model';


@Injectable()
export class ProjectReportEffects {
    delayTime = 700;

    loadProjectReports$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectReportActions.fetchProjectReports),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(() =>
                this.report$.fetchProjectReports({pageNumber: 1, pageSize: 10}).pipe(
                    map((res) => {
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                       return projectReportActions.fetchProjectReportsSuccess({ result: res.Data })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectReportActions.fetchProjectReportsFailure({ err }))})
                    )
                )
            )
    );

    loadReportsByProjectId$ = createEffect(() => 
    this.actions$.pipe(
        ofType(projectReportActions.fetchProjectReportsByProjectId),
        tap(() => this.notifier.updateLoading(true)),
        mergeMap(({ projectId }) =>
            this.report$.projectReportDetails(projectId).pipe(
                map((res) => {
                     console.log(res);

                    setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                   return projectReportActions.fetchProjectReportsByProjectIdSuccess({ result: res.Data ?? new ProjectReportModel() })
                }),
                catchError(err => {
                    this.notifier.updateLoading(false);
                    return of(projectReportActions.fetchProjectReportsByProjectIdFailure({ err }))
                }))
            )
        )
);

    deleteProjectReport$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectReportActions.removeProjectReport),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ id }) =>
                this.report$.deleteProjectReport(id).pipe(
                    map((res) => {
                        
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                       return projectReportActions.removeProjectReportSuccess({ success: true, message: 'Sprint Report deleted successfully' })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectReportActions.removeProjectReportFailure({ err }))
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