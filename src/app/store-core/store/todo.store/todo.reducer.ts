
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as TodoActions from './todo.actions';
// Models
import { TodoModel } from "src/app/suite/features/shared/models/project/todo.model";


export interface TodoState extends EntityState<TodoModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<TodoModel> = createEntityAdapter<TodoModel>({
    selectId: (todo: TodoModel) => todo.Id
});

export const initialTodoState: TodoState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const todoReducer = createReducer(
    initialTodoState,
    on(TodoActions.fetchTodos, (state) => {
        return {...state, isLoading: true }
    }),
    on(TodoActions.fetchTodosByUserId, (state) => {
        return {...state, isLoading: true }
    }),
    on(TodoActions.fetchTodosSuccess, (state, { result }) => {
        return adapter.setAll(result.items,
            {...state, isLoading: false, isDataLoaded: true, hasError: null,
                totalCount: result.totalCount, pageSize: result.pageSize, pageNumber: result.pageNumber   })
    }),
    on(TodoActions.fetchTodosByUserIdSuccess, (state, { result }) => {
        return adapter.setAll(result.items,
            {...state, isLoading: false, isDataLoaded: true, hasError: null,
                totalCount: result.totalCount, pageSize: result.pageSize, pageNumber: result.pageNumber   })
    }),
    on(TodoActions.fetchTodosFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoActions.fetchTodosByUserIdFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoActions.addTodo, (state) => {
        return {...state, isLoading: true }
    }),
    on(TodoActions.addTodoSuccess, (state, {todo}) => {
        return adapter.setAll([todo ,...selectAll(state)], {...state, isLoading: false })
        return {...state, isLoading: false, hasError: null }
    }),
    on(TodoActions.addTodoFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoActions.addBulkTodo, (state) => {
        return {...state, isLoading: true }
    }),
    on(TodoActions.addBulkTodoSuccess, (state, {todo}) => {
        return adapter.setAll([todo ,...selectAll(state)], {...state, isLoading: false })
        return {...state, isLoading: false, hasError: null }
    }),
    on(TodoActions.addBulkTodoFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoActions.updateTodo, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(TodoActions.updateTodoTimeSpent, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(TodoActions.updateTodos, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(TodoActions.updateTodoSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TodoActions.updateTodoFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TodoActions.removeTodo, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(TodoActions.removeTodos, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(TodoActions.removeTodoSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TodoActions.mapTodo, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(TodoActions.mapTodos, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(TodoActions.clearTodos, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getTodoState = createFeatureSelector<TodoState>('todo');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();
