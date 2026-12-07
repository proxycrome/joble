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
import * as todoActions from '@store/todo.store';
import { environment } from 'src/environments/environments';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';

@Injectable()
export class TodoEffects {
  delayTime = 700;

  loadTodos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.fetchTodos),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ page }) => {
        return this.todo$.fetchTodos({ ...page }).pipe(
          map((res) => {
            let result: QueryResultsModel = {
              items: res.Data.Items,
              pageNumber: res.Data.PageNumber,
              pageSize: res.Data.PageSize,
              totalCount: res.Data.TotalSize,
            };
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);
            return todoActions.fetchTodosSuccess({ result });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.fetchTodosFailure({ err: httpErrorMessage(err) }));
          })
        );
      })
    )
  );

  loadTodosByUserId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.fetchTodosByUserId),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ userId, page }) => {
        const startDate = moment(new Date()).format('YYYY-MM-DDT00:00:00');
        return this.todo$
          .fetchTodosByUserId(userId, { startDate, ...page })
          .pipe(
            map((res) => {
              let result: QueryResultsModel = {
                items: res.Data.Items,
                pageNumber: res.Data.PageNumber,
                pageSize: res.Data.PageSize,
                totalCount: res.Data.TotalSize,
              };
              setTimeout(() => {
                this.notifier.updateLoading(false);
              }, this.delayTime);
              return todoActions.fetchTodosByUserIdSuccess({ result });
            }),
            catchError((err) => {
              this.notifier.updateLoading(false);
              return of(todoActions.fetchTodosByUserIdFailure({ err: httpErrorMessage(err) }));
            })
          );
      })
    )
  );

  loadTodoById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.fetchTodoById),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ todoId }) =>
        this.todo$.fetchTodoById(todoId).pipe(
          map((res) => {
            let todo: TodoModel = new TodoModel();

            if (res?.Data?.Id) {
              todo = { ...new TodoModel(), ...res.Data };
            }
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return todoActions.fetchTodoByIdSuccess({ todo });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.fetchTodoByIdFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  loadTodosBySprintId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.fetchTodosBySprintId),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ sprintId, page, teamMemberIds }) =>
        this.todo$
          .fetchTodosBySprintId(sprintId, { ...page }, teamMemberIds)
          .pipe(
            map((res) => {
              let result: QueryResultsModel = new QueryResultsModel();
              console.log(res);
              if (res.Data) {
                result = {
                  items: res.Data.Items,
                  pageNumber: res.Data.PageNumber,
                  pageSize: res.Data.PageSize,
                  totalCount: res.Data.TotalSize,
                };
              }
              console.log(result);
              setTimeout(() => {
                this.notifier.updateLoading(false);
              }, this.delayTime);

              return todoActions.fetchTodosBySprintIdSuccess({ result });
            }),
            catchError((err) => {
              this.notifier.updateLoading(false);
              return of(todoActions.fetchTodosBySprintIdFailure({ err: httpErrorMessage(err) }));
            })
          )
      )
    )
  );

  loadTodosBySprintId_WithFilters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.fetchTodosBySprintId_WithFilters),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ sprintId, filter }) =>
        this.todo$.fetchTodosBySprintId_WithFilters(sprintId, filter).pipe(
          map((res) => {
            console.log(res);

            let result: QueryResultsModel = new QueryResultsModel();

            if (res.Data) {
              result = {
                items: res.Data.Items,
                pageNumber: res.Data.PageNumber,
                pageSize: res.Data.PageSize,
                totalCount: res.Data.TotalSize,
              };
            }
            console.log(result);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return todoActions.fetchTodosBySprintIdSuccess({ result });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.fetchTodosBySprintIdFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  createTodos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.addTodo),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ todo, sprintId }) =>
        this.todo$.createTodo(todo, sprintId).pipe(
          map((res: any) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            let todo: TodoModel = new TodoModel();

            if (res?.Data[0]?.Id) {
              todo = { ...new TodoModel(), ...res.Data[0] };
            }

            return todoActions.addTodoSuccess({ todo });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.addTodoFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  createBulkTodos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.addBulkTodo),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ todo, userId }) =>
        this.todo$.createBulkTodo(todo, userId).pipe(
          map((res: any) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            let todo: TodoModel = new TodoModel();

            if (res?.Data) {
              //todo = {...(new TodoModel), ...res.Data[0]}
              //this.toastr.info('Bulk To-dos created successfully!', 'To-dos Created!')
              //this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser['Id'], page: { pageNumber: 1, pageSize: 100, statusParam: '', app: 'Joble' } }));
              //this.router.navigate(['/suite/pkg/project/todo-dashboard'], { replaceUrl: true });
            }

            return todoActions.addBulkTodoSuccess({ todo });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.addBulkTodoFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  updateTodo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.updateTodo),
      mergeMap(({ update, id, isAlertEnabled }) => {
        if (isAlertEnabled) {
          this.notifier.loading.next(true);
        }
        return this.todo$.updateTodo(update, id).pipe(
          map((res: any) => {
            this.notifier.loading.next(false);
            if (res['ResponseCode'] == '200') {
              if (isAlertEnabled) {
                this.toastr.success('Todo updated successfully', 'Todo', {
                  timeOut: 2000,
                });
              }
              return todoActions.updateTodoSuccess({ result: res.Data });
            } else return todoActions.updateTodoFailure(res);
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            // return of(err);
            return of(todoActions.updateTodoFailure({ err: httpErrorMessage(err) }));
          })
        );
      })
    )
  );

  deleteTodos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.removeTodo),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ id }) =>
        this.todo$.deleteTodo(id).pipe(
          map((res: any) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return todoActions.removeTodoSuccess({
              success: true,
              message: 'Todo deleted successfully',
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.removeTodoFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  uploadTodoFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.uploadTodoFile),
      mergeMap(({ todoId, file }) =>
        this.todo$.uploadTodoFile(todoId, file).pipe(
          map((res: any) => {
            console.log(res);
            return todoActions.uploadTodoFileSuccess();
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.uploadTodoFileFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  updateTodoOrderAndStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.updateTodoOrderAndStatus),
      mergeMap(({ dataArr }) =>
        this.todo$.updateTodoOrderAndStatus(dataArr).pipe(
          map((res: any) => {
            console.log(res);
            return todoActions.updateTodoOrderAndStatusSuccess();
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(todoActions.updateTodoOrderAndStatusFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  updateTodoCountDown$ = createEffect(() =>
    this.actions$.pipe(
      ofType(todoActions.updateTodoCountDown),
      mergeMap(({ todoId, time }) =>
        this.todo$.updateTodoCountDown(todoId, time).pipe(
          map((res: any) => {
            return todoActions.updateTodoCountDownSuccess();
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(err);
            // return of(todoActions.updateTodoCountDownFailure({ err }))
          })
        )
      )
    )
  );

  private returnUrl: string = '';

  constructor(
    private actions$: Actions,
    private todo$: TodoService,
    private router: Router,
    private notifier: NotifierService,
    private store: Store<AppState>,
    private toastr: ToastrService
  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.returnUrl = event.url;
      }
    });
  }
}
