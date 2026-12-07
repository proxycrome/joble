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
import * as sprintActions from '@store/sprint.store';
import { SprintService } from "src/app/suite/features/shared/services/sprint.service";
import { SprintModel } from "src/app/suite/features/shared/models/project/sprint.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";


@Injectable()
export class SprintEffects {
    delayTime = 700;

    loadSprints$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.fetchSprints),
            mergeMap(({page}) =>
                this.sprint$.fetchSprints({pageNumber: page.pageNumber, pageSize: page.pageSize}).pipe(
                    map((res) => {
                         console.log(res);
                        let result: QueryResultsModel = {
                            items: res.Data.Items,
                            pageNumber: res.Data.PageNumber,
                            pageSize: res.Data.PageSize,
                            totalCount: res.Data.TotalSize,
                        };
                      console.log(result);
                       return sprintActions.fetchSprintsSuccess({ result })
                    }),
                    catchError(err => of(sprintActions.fetchSprintsFailure({ err })))
                    )
                )
            )
    );

    loadSprintsByProjectId$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.fetchSprintsByProjectId),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ projectId }) =>
                this.sprint$.fetchSprintsByProjectId(projectId).pipe(
                    map((res) => {
                         console.log(res);

                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                        // If in Data yet
                        if (res.Data == null) 
                            return sprintActions.fetchSprintsByProjectIdSuccess({ result: new QueryResultsModel });

                        let result: QueryResultsModel = {
                            items: res.Data.Items,
                            pageNumber: res.Data.PageNumber,
                            pageSize: res.Data.PageSize,
                            totalCount: res.Data.TotalSize,
                        };

                        // Transform nolonger needed
                        // result.items.map((item) => this.sprintAdapter(item));
                         console.log(result);

                       return sprintActions.fetchSprintsByProjectIdSuccess({ result })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintActions.fetchSprintsByProjectIdFailure({ err }))
                    }))
                )
            )
    );

    updateSprintStatus$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.updateSprintStatus),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ sprintId, status }) =>
                this.sprint$.updateSprintStatus(sprintId, status).pipe(
                    map((res) => {
                         console.log(res);

                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                       return sprintActions.updateSprintStatusSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintActions.updateSprintStatusFailure({ err }))
                    }))
                )
            )
    );

    updateSprint$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.updateSprint),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ update }) =>
                this.sprint$.updateSprint(update).pipe(
                    map((res: any) => {          
                         console.log(res);
                        setTimeout(() => {this.notifier.updateLoading(false);}, this.delayTime);

                        return sprintActions.updateSprintSuccess()
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintActions.updateSprintFailure({ err }))
                    }))
                )
            )
    );

    loadTags$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.fetchSprintTags),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ TenantId }) =>
                this.sprint$.fetchTagsbyUserId(TenantId).pipe(
                    map((res) => {
                        console.log(res);
                        
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                       return sprintActions.fetchSprintTagsSuccess({ tags: res.Data })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintActions.fetchSprintTagsFailure({ err }))
                    }))
                )
            )
    );

    createSprints$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.addSprint),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ sprint, projectId }) =>
                this.sprint$.createSprint(sprint, projectId).pipe(
                    map((res: any) => {
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                        let sprint: SprintModel = new SprintModel;
                        
                        // Transform nolonger needed
                        // sprint = this.sprintAdapter(res.Data);
                        sprint = res.Data;

                         console.log(sprint);

                       return sprintActions.addSprintSuccess({sprint})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintActions.addSprintFailure({ err }))
                    }))
                )
            )
    );

    createTag$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.createSprintTag),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ TagName, TenantId, UserId }) =>
                this.sprint$.createTag(TagName, TenantId, UserId).pipe(
                    map((res) => {
                        
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                       return sprintActions.createSprintTagSuccess({ tag: res })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintActions.createSprintTagFailure({ err }))
                    }))
                )
            )
    );

    deleteSprint$ = createEffect(() => 
        this.actions$.pipe(
            ofType(sprintActions.removeSprint),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({ id }) =>
                this.sprint$.deleteSprint(id).pipe(
                    map((res) => {
                        
                         console.log(res);
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                       return sprintActions.removeSprintSuccess({ success: true, message: 'Sprint deleted successfully' })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(sprintActions.removeSprintFailure({ err }))
                    }))
                )
            )
    );

    sprintAdapter(sprint: any) {
        let item = sprint;

        item.SprintId = item.ProjectId;
            delete item.ProjectId;
        item.sprintMgmt_SprintUsers = item.projectMgmt_ProjectUsers;
            delete item.projectMgmt_ProjectUsers;
        item.SprintTriggers = item.ProjectTriggers;
            delete item.ProjectTriggers;
        item.TagIds = item.ProjectTags;
            delete item.ProjectTags;
        item.SprintFiles = item.ProjectFiles;
            delete item.ProjectFiles;
        item.Status = item.ProjectStatus;
            delete item.ProjectStatus;
        return item;
    }

    private returnUrl: string = '';
  
    constructor(
        private actions$: Actions,
        private sprint$: SprintService,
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