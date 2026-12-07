import { updateTodoMetadata } from './../store/timesheet.store/timesheet.actions';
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
import * as timesheetActions from '@store/timesheet.store';
import { environment } from "src/environments/environments";
import { AuthService } from "src/app/suite/features/shared/services/auth.service";
import { TimesheetService } from "src/app/suite/features/shared/services/timesheet.service";
import { TimeSheet } from "src/app/suite/features/shared/models/project/timesheet.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";
import { SearchService } from "src/app/suite/features/shared/services/search.service";


@Injectable()
export class TimeSheetEffects {
    delayTime = 700;

    loadTimeSheets$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.fetchTimeSheets),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ page }) =>
                this.timesheet$.fetchTimesheets({ pageNumber: page.pageNumber, pageSize: page.pageSize, sortField: page.sortField })
                    .pipe(
                        map((res) => {
                            console.log(res);

                            setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);
                            // timesheetActions.clearTimeSheets();
                            return timesheetActions.fetchTimeSheetsSuccess({ result: res.Deta ?? [] })
                        }),
                        catchError(err => {
                            this.notifier.updateLoading(false);
                            return of(timesheetActions.fetchTimeSheetsFailure({ err }))
                        }))
            )
        )
    );

    loadTimeSheetsByProjectId$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.fetchTimeSheetsByProjectId),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ page, projectIds, data, isArchived }) =>
                this.timesheet$.fetchEntriesByProject(
                    {
                        pageNumber: page.pageNumber,
                        pageSize: page.pageSize,
                        sortField: page.sortField,
                        startDate: page.startDate,
                        endDate: page.endDate
                    },
                    projectIds,
                    data,
                    isArchived)
                    .pipe(
                        map((res) => {
                            console.log(res);

                            setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);
                            // timesheetActions.clearTimeSheets();
                            return timesheetActions.fetchTimeSheetsSuccess({ result: res.Data ?? [] })
                        }),
                        catchError(err => {
                            this.notifier.updateLoading(false);
                            return of(timesheetActions.fetchTimeSheetsFailure({ err }))
                        }))
            )
        )
    );

    loadTimeSheetsByProject$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.fetchTimeSheetsByProject),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ page }) =>
                this.timesheet$.fetchTimesheetByProject(page)
                    .pipe(
                        map((res) => {
                            console.log(res);

                            setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);
                            // timesheetActions.clearTimeSheets();
                            return timesheetActions.fetchTimeSheetsByProjectSuccess({ result: res.Data ?? [] })
                        }),
                        catchError(err => {
                            this.notifier.updateLoading(false);
                            return of(timesheetActions.fetchTimeSheetsByProjectFailure({ err }))
                        }))
            )
        )
    );

    loadTimeSheetsStats$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.fetchTimesheetStats),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ page, projectIds, data }) =>
                this.timesheet$.fetchTimesheetStats(
                    {
                        pageNumber: page.pageNumber,
                        pageSize: page.pageSize,
                        sortField: page.sortField,
                        startDate: page.startDate,
                        endDate: page.endDate
                    },
                    projectIds,
                    data)
                    .pipe(
                        map((res) => {
                            console.log(res);

                            setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);
                            return timesheetActions.fetchTimesheetStatsSuccess({ result: res.Data ?? [] })
                        }),
                        catchError(err => {
                            this.notifier.updateLoading(false);
                            return of(timesheetActions.fetchTimesheetStatsFailure({ err }))
                        }))
            )
        )
    );

    createTimeSheets$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.addTimeSheet),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ timesheet }) =>
                this.timesheet$.createTimesheet(timesheet).pipe(
                    map((res: any) => {

                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        let timesheet: TimeSheet = new TimeSheet;

                        timesheet = this.timesheetAdapter(res.Data);

                        return timesheetActions.addTimeSheetSuccess({ timesheet: timesheet })
                    }),
                    catchError(err => {
                         console.log(err);
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.addTimeSheetFailure({ err }))
                    }))
            )
        )
    );

    // updateTimeSheets$ = createEffect(() => 
    //     this.actions$.pipe(
    //         ofType(timesheetActions.updateTimeSheet),
    //         tap(() => this.notifier.updateLoading(true)),
    //         mergeMap(({ update, timesheetId }) =>
    //             this.timesheet$.updateTimesheet(update, timesheetId).pipe(
    //                 map((res: any) => {          
    //                      console.log(res);
    //                     setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

    //                     return timesheetActions.updateTimeSheetSuccess()
    //                 }),
    //                 catchError(err => {
    //                     this.notifier.updateLoading(false);
    //                     return of(timesheetActions.addTimeSheetFailure({ err }))
    //                 }))
    //             )
    //         )
    // );

    updateRecordedTimeForTodo$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.updateRecordedTimeForTodo),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ todoId, time }) =>
                this.timesheet$.updateRecordedTimeForTodo(todoId, time).pipe(
                    map((res: any) => {
                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.updateRecordedTimeForTodoSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.updateRecordedTimeForTodoFailure({ err }))
                    }))
            )
        )
    );

    archiveTodo$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.archiveTodo),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ todoIds }) =>
                this.timesheet$.archiveTodos(todoIds).pipe(
                    map((res: any) => {
                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.archiveTodoSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.archiveTodoFailure({ err }))
                    }))
            )
        )
    );

    unarchiveTodo$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.unarchiveTodo),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ todoIds }) =>
                this.timesheet$.unarchiveTodos(todoIds).pipe(
                    map((res: any) => {
                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.unarchiveTodoSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.unarchiveTodoFailure({ err }))
                    }))
            )
        )
    );

    lockMultipleTodo$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.lockMultipleTodos),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ todoIds }) =>
                this.timesheet$.lockMultipleTodos(todoIds).pipe(
                    map((res: any) => {
                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.lockMultipleTodosSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.lockMultipleTodosFailure({ err }))
                    }))
            )
        )
    );

    updateTodoMetadata$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.updateTodoMetadata),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ todoId, metadata }) =>
                this.timesheet$.updateTodoMetadata(todoId, metadata).pipe(
                    map((res: any) => {
                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.updateTodoMetadataSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.updateTodoMetadataFailure({ err }))
                    }))
            )
        )
    );

    loadTimesheetDashboardData$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.fetchTimeSheetDashboardData),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ filters }) =>
                this.timesheet$.getdashboarddata(filters).pipe(
                    map((res: any) => {
                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.fetchTimeSheetDashboardDataSuccess({ result: res })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.fetchTimeSheetDashboardDataFailure({ err }))
                    }))
            )
        )
    );

    loadRecentActivities$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.topRecentActivities),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ numberOfActivities }) =>
                this.timesheet$.topRecentActivities(numberOfActivities).pipe(
                    map((res: any) => {
                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.topRecentActivitiesSuccess({ result: res })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.topRecentActivitiesFailure({ err }))
                    }))
            )
        )
    );

    deleteTimeSheets$ = createEffect(() =>
        this.actions$.pipe(
            ofType(timesheetActions.removeTimeSheet),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ id }) =>
                this.timesheet$.deleteTimesheet(id).pipe(
                    map((res: any) => {

                        console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false); }, this.delayTime);

                        return timesheetActions.removeTimeSheetSuccess({ success: true, message: 'TimeSheet deleted successfully' })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(timesheetActions.removeTimeSheetFailure({ err }))
                    }))
            )
        )
    );

    // timeSheetSearch$ = createEffect(() => 
    //     this.actions$.pipe(
    //         ofType(timesheetActions.timeSheetSearch),
    //         tap(() => this.notifier.updateLoading(true)),
    //         switchMap(({ searchTerm }) =>
    //             this.search$.timeSheetSearch( searchTerm ).pipe(
    //                 map((res) => {
    //                     let result = res.Data;
    //                      console.log(res);
    //                      console.log(result);
    //                     setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

    //                     return timesheetActions.timeSheetSearchResults({ result })
    //                 }),
    //                 catchError(err => {
    //                     this.notifier.updateLoading(false);
    //                     return of(err)
    //                 }))
    //             )
    //         )
    //     );





    private returnUrl: string = '';

    timesheetAdapter(timesheet: any) {
        let item = timesheet;

        item.Id = item.TimeSheetId;
        delete item.TimeSheetId;
        item.Status = item.TimeSheetStatus;
        delete item.TimeSheetStatus;
        // item.Duration = item.Duration;
        // item.Name = item.Name;
        // item.StartDate = item.StartDate;
        // item.EndDate = item.EndDate;
        return item;
    }

    constructor(
        private actions$: Actions,
        private timesheet$: TimesheetService,
        private search$: SearchService,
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