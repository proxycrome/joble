// NGRX
import { createSelector } from '@ngrx/store';
import { getTodoState, selectAll, selectEntities, selectIds, selectTotal } from './todo.reducer';

export const selectLoadingStatus = createSelector(
    getTodoState,
    todoState => todoState.isLoading
);

export const selectError = createSelector(
    getTodoState,
    todoState => todoState.hasError
);

export const selectTodoById = (id: string) => createSelector(
    getTodoState,
    todoState => todoState.entities[id]
);
  
export const selectLatestTodo = createSelector(
    getTodoState,
    todoState => todoState.entities[todoState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getTodoState,
    todoState => todoState.totalCount
);

export const selectTodosById = (ids: string[]) => createSelector(
    getTodoState,
    todoState => ids.map(id => todoState.entities[id])
);
    
export const selectTodoIds = createSelector(getTodoState, selectIds );

export const selectTodoEntities = createSelector(getTodoState, selectEntities ); 
 
export const selectAllTodos = createSelector(getTodoState, selectAll );

export const selectTodoTotal = createSelector(getTodoState, selectTotal );
