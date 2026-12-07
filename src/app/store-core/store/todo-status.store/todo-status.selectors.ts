// NGRX
import { createSelector } from '@ngrx/store';
import { getTodoStatusState, selectAll, selectEntities, selectIds, selectTotal } from './todo-status.reducer';

export const selectLoadingStatus = createSelector(
    getTodoStatusState,
    todoStatusState => todoStatusState.isLoading
);

export const selectError = createSelector(
    getTodoStatusState,
    todoStatusState => todoStatusState.hasError
);

export const selectTodoStatusById = (id: string) => createSelector(
    getTodoStatusState,
    todoStatusState => todoStatusState.entities[id]
);
  
export const selectLatestTodoStatus = createSelector(
    getTodoStatusState,
    todoStatusState => todoStatusState.entities[todoStatusState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getTodoStatusState,
    todoStatusState => todoStatusState.totalCount
);

export const selectManyTodoStatusById = (ids: string[]) => createSelector(
    getTodoStatusState,
    todoStatusState => ids.map(id => todoStatusState.entities[id])
);
    
export const selectTodoStatusIds = createSelector(getTodoStatusState, selectIds );

export const selectTodoStatusEntities = createSelector(getTodoStatusState, selectEntities ); 
 
export const selectAllTodoStatus = createSelector(getTodoStatusState, selectAll );

export const selectTodoStatusTotal = createSelector(getTodoStatusState, selectTotal );
