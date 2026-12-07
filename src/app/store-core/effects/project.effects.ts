import { updateProjectStatus } from './../store/project.store/project.actions';
// Angular
import { Injectable } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
// RxJS
import { catchError, exhaustMap, filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { defer, Observable, of } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, select, Store } from '@ngrx/store';

import { AppState } from "@store/index";
import * as projectActions from '@store/project.store';
import { environment } from "src/environments/environments";
import { AuthService } from "src/app/suite/features/shared/services/auth.service";
import { ProjectService } from "src/app/suite/features/shared/services/project.service";
import { ProjectModel } from "src/app/suite/features/shared/models/project/project.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";
import { SearchService } from "src/app/suite/features/shared/services/search.service";


@Injectable()
export class ProjectEffects {
    delayTime = 700;

    loadAllProjects$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.fetchAllProjects),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ page }) =>
                this.project$.fetchProjects({ pageNumber: page.pageNumber, pageSize: page.pageSize, sortField: page.sortField, startDate: page.startDate, endDate: page.endDate, app: page.app })
                .pipe(
                    map((res) => {
                        console.log(res.Data, 'i am all projects data!!');
                        if (res.Data) {
                            let result: QueryResultsModel = {
                                items: res.Data.Items,
                                pageNumber: res.Data.PageNumber,
                                pageSize: res.Data.PageSize,
                                totalCount: res.Data.TotalSize,
                            };
                            console.log(result);
                            result.items.map((item) => this.projectAdapter(item));
    
                            setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                            return projectActions.fetchProjectsSuccess({ result })
                        }

                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                        return projectActions.clearProjects();
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.fetchProjectsFailure({ err }))
                    }))
                )
            )
    );

    loadProjects$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.fetchProjects),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ page }) =>
                this.project$.fetchProjectsbyId({ pageNumber: page.pageNumber, pageSize: page.pageSize, sortField: page.sortField })
                .pipe(
                    map((res) => {
                         console.log(res.Data);
                        if (res.Data) {
                            let result: QueryResultsModel = {
                                items: res.Data.Items,
                                pageNumber: res.Data.PageNumber,
                                pageSize: res.Data.PageSize,
                                totalCount: res.Data.TotalSize,
                            };
                             console.log(result);
                            result.items.map((item) => this.projectAdapter(item));
    
                            setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                            return projectActions.fetchProjectsSuccess({ result })
                        }

                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                        return projectActions.clearProjects();
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.fetchProjectsFailure({ err }))
                    }))
                )
            )
    );

    getProjectsActualValue$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.fetchProjectActualValue),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ projectId }) =>
                this.project$.fetchProjectActualValue(projectId)
                .pipe(
                    map((res) => {
                         console.log(res);
                        
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                        return projectActions.fetchProjectActualValueSuccess({ result: res });
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.fetchProjectActualValueFailure({ err }))
                    }))
                )
            )
    );

    updateProjectStatus$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.updateProjectStatus),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ projectId, status }) =>
                this.project$.updateProjectStatus(projectId, status).pipe(
                    map((res) => {
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                        return projectActions.updateProjectStatusSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.updateProjectStatusFailure({ err }))
                    }))
                )
            )
    );

    getProjectMembers$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.getProjectMembers),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ projectId }) =>
                this.project$.fetchProjectsMembers(projectId).pipe(
                    map((res) => {
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                        return projectActions.getProjectMembersSuccess({data: res.Data})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.getProjectMembersFailure({ err }))
                    }))
                )
            )
    );

    createProjects$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.addProject),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ project, userId }) =>
                this.project$.createProject(project, userId ).pipe(
                    map((res: any) => {
                        
                      console.log(res);
                     setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                        let project: ProjectModel = new ProjectModel;

                        project = this.projectAdapter(res.Data);

                        return projectActions.addProjectSuccess({project: project})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.addProjectFailure({ err }))
                    }))
                )
            )
    );
    
    updateProjects$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.updateProject),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ update, projectId }) =>
                this.project$.updateProject(update, projectId).pipe(
                    map((res: any) => {          
                         console.log(res);
                        setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                        return projectActions.updateProjectSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.addProjectFailure({ err }))
                    }))
                )
            )
    );
    
    setProjectRate$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.setProjectRate),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ rateData }) =>
                this.project$.setProjectRate(rateData).pipe(
                    map((res: any) => {          
                         console.log(res);
                        setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                        return projectActions.setProjectRateSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.setProjectRateFailure({ err }))
                    }))
                )
            )
    );
    
    fetchProjectDashboardData$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.fetchProjectDashboardData),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ projectId }) =>
                this.project$.fetchProjectDashboardData(projectId).pipe(
                    map((res: any) => {          
                         console.log(res);
                        setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                        return projectActions.fetchProjectDashboardDataSuccess({ result: res.Data})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.fetchProjectDashboardDataFailure({ err }))
                    }))
                )
            )
    );

    deleteProjects$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.removeProject),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ id }) =>
                this.project$.deleteProject(id).pipe(
                    map((res: any) => {
                        
                         console.log(res);
                        setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                       return projectActions.removeProjectSuccess({ success: true, message: 'Project deleted successfully'})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(projectActions.removeProjectFailure({ err }))
                    }))
                )
            )
    );

    globalSearch$ = createEffect(() => 
        this.actions$.pipe(
            ofType(projectActions.globalSearch),
            tap(() => this.notifier.updateLoading(true)),
            switchMap(({ searchTerm }) =>
                this.search$.globalSearch( searchTerm ).pipe(
                    map((res) => {
                        let result = res.Data;
                         console.log(res);
                         console.log(result);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                        return projectActions.globalSearchResults({ result })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(err)
                    }))
                )
            )
        );


    private returnUrl: string = '';

    projectAdapter(project: any) {
        let item = project;

        item.Id = item.ProjectId;
            delete item.ProjectId;
        item.Status = item.ProjectStatus;
            delete item.ProjectStatus;
        // item.Duration = item.Duration;
        // item.Name = item.Name;
        // item.StartDate = item.StartDate;
        // item.EndDate = item.EndDate;
        return item;
    }
  
    constructor(
        private actions$: Actions,
        private project$: ProjectService,
        private search$: SearchService,
        private router: Router,
        private notifier: NotifierService,
        private store: Store<AppState>) { 
            this.router.events.subscribe(event => {
                if (event instanceof NavigationEnd) {
                this.returnUrl = event.url;
                }
            });
        }
}