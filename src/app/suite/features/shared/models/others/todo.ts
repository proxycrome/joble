export interface TodoAnalytics {
    TodoCompletionRateonTime?: any
    TodoCompletedOnTime?: any
    WeeklyTotalTodoCompletedOnTime?: any
    WeeklyAnalytics?: WeeklyAnalytics
    WeeklyTotalTodo?: any
    TotalTodo?: any
    TotalCompletedTodo?: any
    WeeklyTotalTodoCompleted?: any
    WeeklyTodoCompletionRateOnTime?: any
}

export interface WeeklyAnalytics {
    Monday?: number
    Tuesday?: number
    Wednesday?: number
    Thursday?: number
    Friday?: number
    Saturday?: number
}
  