import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { createProjectModel, ProjectModel } from 'src/app/suite/features/shared/models/project/project.model'

export const fetchProjects = createAction('[Project/API] Fetch Projects', props<{ page: QueryParamsModel }>());

export const fetchAllProjects = createAction('[Project/API] Fetch All Projects', props<{ page: QueryParamsModel }>());

export const fetchProjectsSuccess = createAction('[Project/API] Fetch Projects Success', props<{ result: QueryResultsModel }>());

export const fetchProjectsFailure = createAction('[Project/API] Fetch Projects Failed', props<{ err: any }>());

export const fetchProjectActualValue = createAction('[Project/API] Fetch Projects Actual Value', props<{ projectId: string }>());

export const fetchProjectActualValueSuccess = createAction('[Project/API] Fetch Projects Actual Value Success', props<{ result: any }>());

export const fetchProjectActualValueFailure = createAction('[Project/API] Fetch Projects Actual Value Failed', props<{ err: any }>());

export const fetchProjectDashboardData = createAction('[Project/API] Fetch Projects Dashboard Data', props<{ projectId: string }>());

export const fetchProjectDashboardDataSuccess = createAction('[Project/API] Fetch Projects Dashboard Data Success', props<{ result: any }>());

export const fetchProjectDashboardDataFailure = createAction('[Project/API] Fetch Projects Dashboard Data Failed', props<{ err: any }>());

export const addProject = createAction('[Project/API] Add Project', props<{ project: createProjectModel, userId: string }>());

export const addProjectSuccess = createAction('[Project/API] Add Project Success', props<{ project: ProjectModel }>());

export const addProjectFailure = createAction('[Project/API] Add Project Failed', props<{ err: any }>());

export const setProjectRate = createAction('[Project/API] Set Project Rate', props<{ rateData: any}>());

export const setProjectRateSuccess = createAction('[Project/API] Set Project Rate Success');

export const setProjectRateFailure = createAction('[Project/API] Set Project Rate Failed', props<{ err: any }>());

export const updateProject = createAction('[Project/API] Update Project', props<{ update: Update<ProjectModel>, projectId: string }>());

export const updateProjects = createAction('[Project/API] Update Multiple Project', props<{ updates: Update<ProjectModel>[] }>());

export const updateProjectSuccess = createAction('[Project/API] Update Project Success');

export const updateProjectStatus = createAction('[Sprint/API] Update Project Status', props<{ projectId: string, status: any }>());

export const updateProjectStatusSuccess = createAction('[Sprint/API] Update Project Status Success');

export const updateProjectStatusFailure = createAction('[Sprint/API] Update Project Status Failed', props<{ err: any }>());

export const getProjectMembers = createAction('[Sprint/API] Get Project Members', props<{ projectId: string}>());

export const getProjectMembersSuccess = createAction('[Sprint/API] Get Project Members Success', props<{data: any}>());

export const getProjectMembersFailure = createAction('[Sprint/API] Get Project Members Failed', props<{ err: any }>());

export const updateProjectFailure = createAction('[Project/API] Update Project Failed', props<{ err: any }>());

export const removeProject = createAction('[Project/API] Remove Project', props<{ id: string }>());

export const removeProjectSuccess = createAction('[Project/API] Remove Project Success', props<{ success: boolean, message: string}>());

export const removeProjectFailure = createAction('[Project/API] Remove Project Failed', props<{ err: any }>());

export const removeProjects = createAction('[Project/API] Remove Multiple Project', props<{ ids: string[] }>());

export const mapProject = createAction('[Project/API] Map Project', props<{ entityMap: EntityMapOne<ProjectModel> }>());

export const mapProjects = createAction('[Project/API] Map Projects', props<{ entityMap: EntityMap<ProjectModel> }>());

export const deleteProjectsByPredicate = createAction('[Project/API] Delete Projects By Predicate', props<{ predicate: Predicate<ProjectModel> }>());

export const clearProjects = createAction('[Project/API] Clear Project');

export const globalSearch = createAction('[Project/API] Global Search', props<{ searchTerm: string }>());

export const globalSearchResults = createAction('[Project/API] Global Search Results', props<{ result: any }>());
