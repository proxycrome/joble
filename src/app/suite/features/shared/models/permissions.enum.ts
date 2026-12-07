export enum PermissionLists {
    ADD_USERS = 'can_add_users',

    REMOVE_USERS = 'can_remove_user',

    CREATE_EVENT = "can_create_event",

    CAN_ASSIGN = "can_assign_roles_and_permissions",

    PROJECTS = "can_create_edit_delete_projects",

    ALL_PROJECTS = "view_all_projects",

    TODOS = "can_create_edit_delete_todos",

    SPRINTS = "can_create_edit_delete_sprints",

    TEAM_TODOS = "can_assign_team's_todos",

    TIMESHEET = "can_access_and_modify_timesheet",

    TIMESHEET_REPORT = "can_download_timesheet_report",

    ADJUST_TIMESHEET = "can_adjust_timesheet_entries",

    LOCK_TODO = "can_lock_todo",

    PROJECT_RATE = "can_adjust_project_rate",

    UPDATE_TEAM_PROJECT = "can_update_other_user's_project",

    ACTIVITY = "can_toggle_activity_off_and_on",

    OTHER_ACTIVITIES = "can_view_other_team_members_activities",

    OTHER_TIMESHEET = "can_view_other_team_members_timesheet",

    CREATE_MEETINGS = "can_create_meetings",

    OTHER_CALENDARS = "can_view_other_team_members_calender",

    TRIGGERS = "can_create_triggers",

    ALL = "all"
}