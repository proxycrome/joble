import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { createTodoStatusModel, TodoStatusModel } from 'src/app/suite/features/shared/models/project/todo-status.model'

export const fetchTodoStatus = createAction('[TodoStatus/API] Fetch TodoStatus', props<{ page: QueryParamsModel }>());
// export const fetchTodoStatus = createAction('[TodoStatus/API] Fetch TodoStatus');

export const fetchTodoStatusSuccess = createAction('[TodoStatus/API] Fetch TodoStatus Success', props<{ result: QueryResultsModel }>());

export const fetchTodoStatusFailure = createAction('[TodoStatus/API] Fetch TodoStatus Failed', props<{ err: any }>());

export const fetchTodoStatusBySprintId = createAction('[Sprint/API] Fetch TodoStatus By Sprint ID', props<{ sprintId: string }>());

export const fetchTodoStatusBySprintIdSuccess = createAction('[Sprint/API] Fetch TodoStatus By Sprint Success', props<{ result: QueryResultsModel }>());

export const fetchTodoStatusBySprintIdFailure = createAction('[Sprint/API] Fetch TodoStatus By Sprint Failed', props<{ err: any }>());

export const addTodoStatus = createAction('[TodoStatus/API] Add TodoStatus', props<{ todoStatus: any, sprintId: string }>());

export const addTodoStatusSuccess = createAction('[TodoStatus/API] Add TodoStatus Success', props<{ todoStatus: TodoStatusModel }>());

export const addTodoStatusFailure = createAction('[TodoStatus/API] Add TodoStatus Failed', props<{ err: any }>());

export const updateTodoStatus = createAction('[TodoStatus/API] Update TodoStatus', props<{ update: Update<TodoStatusModel>, statusId: string }>());

export const updateManyTodoStatus = createAction('[TodoStatus/API] Update Multiple TodoStatus', props<{ updates: Update<TodoStatusModel>[] }>());

export const updateTodoStatusSuccess = createAction('[TodoStatus/API] Update TodoStatus Success');

export const updateTodoStatusFailure = createAction('[TodoStatus/API] Update TodoStatus Failed', props<{ err: any }>());

export const removeTodoStatus = createAction('[TodoStatus/API] Remove TodoStatus', props<{ id: string }>());

export const removeTodoStatusSuccess = createAction('[TodoStatus/API] Remove TodoStatus Success', props<{ success: boolean, message: string}>());

export const removeTodoStatusFailure = createAction('[TodoStatus/API] Remove TodoStatus Failed', props<{ err: any }>());

export const removeManyTodoStatus = createAction('[TodoStatus/API] Remove Multiple TodoStatus', props<{ ids: string[] }>());

export const mapTodoStatus = createAction('[TodoStatus/API] Map TodoStatus', props<{ entityMap: EntityMapOne<TodoStatusModel> }>());

export const mapManyTodoStatus = createAction('[TodoStatus/API] Map TodoStatus', props<{ entityMap: EntityMap<TodoStatusModel> }>());

export const deleteTodoStatusByPredicate = createAction('[TodoStatus/API] Delete TodoStatus By Predicate', props<{ predicate: Predicate<TodoStatusModel> }>());

export const clearTodoStatus = createAction('[TodoStatus/API] Clear TodoStatus');
