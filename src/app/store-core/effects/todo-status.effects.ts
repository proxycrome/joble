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
import * as todoStatusActions from '@store/todo-status.store';
import { environment } from "src/environments/environments";
import { AuthService } from "src/app/suite/features/shared/services/auth.service";
import { TodoStatusService } from "src/app/suite/features/shared/services/todo-status.service";
import { TodoStatusModel } from "src/app/suite/features/shared/models/project/todo-status.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';


@Injectable()
export class TodoStatusEffects {
    delayTime = 700;

    loadTodoStatusBySprintId$ = createEffect(() => 
        this.actions$.pipe(
            ofType(todoStatusActions.fetchTodoStatusBySprintId),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ sprintId }) =>
                this.todoStatus$.fetchTodoStatusBySprintId(sprintId)
                .pipe(
                    map((res) => {
                         console.log(res);

                        let result: QueryResultsModel = new QueryResultsModel();

                        if (res.Data) {
                            result = {
                               items: res.Data,
                               pageNumber: res.Data.PageNumber,
                               pageSize: res.Data.PageSize,
                               totalCount: res.Data.TotalSize,
                           };
                        }
                         console.log(result);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                        
                        return todoStatusActions.fetchTodoStatusBySprintIdSuccess({ result })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(todoStatusActions.fetchTodoStatusBySprintIdFailure({ err: httpErrorMessage(err) }))
                    }))
                )
            )
    );

    createTodoStatus$ = createEffect(() => 
        this.actions$.pipe(
            ofType(todoStatusActions.addTodoStatus),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ todoStatus, sprintId }) =>
                this.todoStatus$.createTodoStatus(todoStatus, sprintId).pipe(
                    map((res: any) => {
                        
                      console.log(res);
                     setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                     let todoStatus: TodoStatusModel = new TodoStatusModel;

                     if (res?.Data) {
                        todoStatus = {...(new TodoStatusModel), ...res.Data}
                     }

                       return todoStatusActions.addTodoStatusSuccess({todoStatus})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(todoStatusActions.addTodoStatusFailure({ err: httpErrorMessage(err) }))
                    }))
                )
            )
    );

    updateTodoStatus$ = createEffect(() => 
        this.actions$.pipe(
            ofType(todoStatusActions.updateTodoStatus),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ update, statusId }) =>
                this.todoStatus$.updateTodoStatus(update, statusId).pipe(
                    map((res: any) => {
                         console.log(res);

                        setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);
                       return todoStatusActions.updateTodoStatusSuccess();
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(todoStatusActions.updateTodoStatusFailure({ err: httpErrorMessage(err) }))
                    }))
                )
            )
    );

    deleteTodoStatus$ = createEffect(() => 
        this.actions$.pipe(
            ofType(todoStatusActions.removeTodoStatus),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ id }) =>
                this.todoStatus$.deleteTodoStatus(id).pipe(
                    map((res: any) => {
                        
                         console.log(res);
                        setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                       return todoStatusActions.removeTodoStatusSuccess({ success: true, message: 'TodoStatus deleted successfully'})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(todoStatusActions.removeTodoStatusFailure({ err: httpErrorMessage(err) }))
                    }))
                )
            )
    );

    private returnUrl: string = '';
  
    constructor(
        private actions$: Actions,
        private todoStatus$: TodoStatusService,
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
