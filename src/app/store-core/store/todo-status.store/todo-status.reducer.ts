
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as TodoStatusActions from './todo-status.actions';
// Models
import { TodoStatusModel } from "src/app/suite/features/shared/models/project/todo-status.model";


export interface TodoStatusState extends EntityState<TodoStatusModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<TodoStatusModel> = createEntityAdapter<TodoStatusModel>({
    selectId: (todo: TodoStatusModel) => todo.Id
});

export const initialTodoStatusState: TodoStatusState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const todoStatusReducer = createReducer(
    initialTodoStatusState,
    on(TodoStatusActions.fetchTodoStatus, (state) => {
        return {...state, isLoading: true }
    }),
    on(TodoStatusActions.fetchTodoStatusSuccess, (state, { result }) => {
        return adapter.addMany(result.items, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null, 
                totalCount: result.totalCount, pageSize: result.pageSize, pageNumber: result.pageNumber   })
    }),
    on(TodoStatusActions.fetchTodoStatusFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoStatusActions.addTodoStatus, (state) => {
        return {...state, isLoading: true }
    }),
    on(TodoStatusActions.addTodoStatusSuccess, (state, {todoStatus}) => {
        return adapter.setAll([todoStatus ,...selectAll(state)], {...state, isLoading: false })
        return {...state, isLoading: false, hasError: null }
    }),
    on(TodoStatusActions.addTodoStatusFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoStatusActions.updateTodoStatus, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(TodoStatusActions.updateManyTodoStatus, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(TodoStatusActions.updateTodoStatusSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TodoStatusActions.updateTodoStatusFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoStatusActions.removeTodoStatus, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(TodoStatusActions.removeManyTodoStatus, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(TodoStatusActions.removeTodoStatusSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TodoStatusActions.mapTodoStatus, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(TodoStatusActions.mapManyTodoStatus, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(TodoStatusActions.clearTodoStatus, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getTodoStatusState = createFeatureSelector<TodoStatusState>('todo-status');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();