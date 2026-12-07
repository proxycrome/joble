import { EntityMap, EntityMapOne, Predicate, Update } from '@ngrx/entity';
import { Action, createAction, props } from '@ngrx/store';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import {
  createTodoModel,
  TodoModel,
} from 'src/app/suite/features/shared/models/project/todo.model';

export const fetchTodos = createAction(
  '[Todo/API] Fetch Todos',
  props<{ page: QueryParamsModel }>()
);
// export const fetchTodos = createAction('[Todo/API] Fetch Todos');

export const fetchTodosSuccess = createAction(
  '[Todo/API] Fetch Todos Success',
  props<{ result: QueryResultsModel }>()
);

export const fetchTodosFailure = createAction(
  '[Todo/API] Fetch Todos Failed',
  props<{ err: any }>()
);

export const fetchTodosByUserId = createAction(
  '[Todo/API] Fetch Todos By User Id',
  props<{ userId: string; page: QueryParamsModel }>()
);

export const fetchTodosByUserIdSuccess = createAction(
  '[Todo/API] Fetch Todos By User Id Success',
  props<{ result: QueryResultsModel }>()
);

export const fetchTodosByUserIdFailure = createAction(
  '[Todo/API] Fetch Todos By User Id Failed',
  props<{ err: any }>()
);

export const fetchTodoById = createAction(
  '[Todo/API] Fetch Todo By Id',
  props<{ todoId: string }>()
);

export const fetchTodoByIdSuccess = createAction(
  '[Todo/API] Fetch Todo By Id Success',
  props<{ todo: TodoModel }>()
);

export const fetchTodoByIdFailure = createAction(
  '[Todo/API] Fetch Todo By Id Failed',
  props<{ err: any }>()
);

export const fetchTodosBySprintId = createAction(
  '[Sprint/API] Fetch Todos By Sprint ID',
  props<{
    sprintId: string;
    page: QueryParamsModel;
    teamMemberIds?: string[];
  }>()
);

export const fetchTodosBySprintId_WithFilters = createAction(
  '[Sprint/API] Fetch Todos By Sprint ID with Filters',
  props<{ sprintId: string; filter: QueryParamsModel }>()
);

export const fetchTodosBySprintIdSuccess = createAction(
  '[Sprint/API] Fetch Todos By Sprint Success',
  props<{ result: QueryResultsModel }>()
);

export const fetchTodosBySprintIdFailure = createAction(
  '[Sprint/API] Fetch Todos By Sprint Failed',
  props<{ err: any }>()
);

export const addTodo = createAction(
  '[Todo/API] Add Todo',
  props<{ todo: any; sprintId: string }>()
);

export const addTodoSuccess = createAction(
  '[Todo/API] Add Todo Success',
  props<{ todo: TodoModel }>()
);

export const addTodoFailure = createAction(
  '[Todo/API] Add Todo Failed',
  props<{ err: any }>()
);

export const addBulkTodo = createAction(
  '[Todo/API] Add Bulk Todo',
  props<{ todo: any; userId: string }>()
);

export const addBulkTodoSuccess = createAction(
  '[Todo/API] Add Bulk Todo Success',
  props<{ todo: TodoModel }>()
);

export const addBulkTodoFailure = createAction(
  '[Todo/API] Add Bulk Todo Failed',
  props<{ err: any }>()
);

export const updateTodoTimeSpent = createAction(
  '[Todo/API] Update Todo Time Spent',
  props<{ update: Update<TodoModel> }>()
);

export const updateTodoCountDown = createAction(
  '[Todo/API] Update Todo Time Spent On Server',
  props<{ todoId: string; time: string }>()
);

export const updateTodoCountDownSuccess = createAction(
  '[Todo/API] Update Todo Time Spent on Server Success'
);

export const updateTodo = createAction(
  '[Todo/API] Update Todo',
  props<{ update: any; id: string; isAlertEnabled?: boolean }>()
);

export const updateTodos = createAction(
  '[Todo/API] Update Multiple Todo',
  props<{ updates: Update<TodoModel>[] }>()
);

export const updateTodoSuccess = createAction(
  '[Todo/API] Update Todo Success',
  props<{ result: any }>()
);

export const updateTodoFailure = createAction(
  '[Todo/API] Update Todo Failed',
  props<{ err: any }>()
);

export const removeTodo = createAction(
  '[Todo/API] Remove Todo',
  props<{ id: string }>()
);

export const removeTodoSuccess = createAction(
  '[Todo/API] Remove Todo Success',
  props<{ success: boolean; message: string }>()
);

export const removeTodoFailure = createAction(
  '[Todo/API] Remove Todo Failed',
  props<{ err: any }>()
);

export const removeTodos = createAction(
  '[Todo/API] Remove Multiple Todo',
  props<{ ids: string[] }>()
);

export const mapTodo = createAction(
  '[Todo/API] Map Todo',
  props<{ entityMap: EntityMapOne<TodoModel> }>()
);

export const mapTodos = createAction(
  '[Todo/API] Map Todos',
  props<{ entityMap: EntityMap<TodoModel> }>()
);

export const deleteTodosByPredicate = createAction(
  '[Todo/API] Delete Todos By Predicate',
  props<{ predicate: Predicate<TodoModel> }>()
);

export const clearTodos = createAction('[Todo/API] Clear Todo');

export const uploadTodoFile = createAction(
  '[Todo/API] Upload Todo File',
  props<{ todoId: string; file: any }>()
);

export const uploadTodoFileSuccess = createAction(
  '[Todo/API] Upload Todo File Success'
);

export const uploadTodoFileFailure = createAction(
  '[Todo/API] Upload Todo File Failed',
  props<{ err: any }>()
);

export const updateTodoOrderAndStatus = createAction(
  '[Todo/API] Update Todo Order And Status',
  props<{ dataArr: any[] }>()
);

export const updateTodoOrderAndStatusSuccess = createAction(
  '[Todo/API] Update Todo Order And Status Success'
);

export const updateTodoOrderAndStatusFailure = createAction(
  '[Todo/API] Update Todo Order And Status Failed',
  props<{ err: any }>()
);
