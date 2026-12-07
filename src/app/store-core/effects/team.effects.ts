// Angular
import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
// RxJS
import {
  catchError,
  exhaustMap,
  filter,
  map,
  mergeMap,
  switchMap,
  tap,
  withLatestFrom,
} from 'rxjs/operators';
import { defer, Observable, of } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, select, Store } from '@ngrx/store';

import { AppState } from '@store/index';
import * as teamActions from '@store/team.store';
import { TeamService } from 'src/app/suite/features/shared/services/team.service';
import {
  TeamModel,
  TeamResultModel,
} from 'src/app/suite/features/shared/models/team/team.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Injectable()
export class TeamEffects {
  delayTime = 700;

  loadTeams$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamActions.fetchTeams),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ page, pageSize }) =>
        this.team$.fetchTeams({ pageNumber: page, pageSize }).pipe(
          map((res) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return teamActions.fetchTeamsSuccess({
              result: (res.Data || []).map((d: TeamResultModel) => d.Team),
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(teamActions.fetchTeamsFailure({ err }));
          })
        )
      )
    )
  );

  createTeams$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamActions.addTeam),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ team }) =>
        this.team$.createTeam(team).pipe(
          map((res: any) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            let team: TeamModel = new TeamModel();

            // Transform nolonger needed
            // team = this.teamAdapter(res.Data);
            team = res.Data;

            console.log(team);

            return teamActions.addTeamSuccess({ team });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(teamActions.addTeamFailure({ err }));
          })
        )
      )
    )
  );

  deleteTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamActions.removeTeam),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ id }) =>
        this.team$.deleteTeam(id).pipe(
          map((res) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return teamActions.removeTeamSuccess({
              success: true,
              message: 'Team deleted successfully',
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(teamActions.removeTeamFailure({ err }));
          })
        )
      )
    )
  );

  teamAdapter(team: any) {
    let item = team;

    item.TeamId = item.ProjectId;
    delete item.ProjectId;
    item.teamMgmt_TeamUsers = item.projectMgmt_ProjectUsers;
    delete item.projectMgmt_ProjectUsers;
    item.TeamTriggers = item.ProjectTriggers;
    delete item.ProjectTriggers;
    item.TagIds = item.ProjectTags;
    delete item.ProjectTags;
    item.TeamFiles = item.ProjectFiles;
    delete item.ProjectFiles;
    item.Status = item.ProjectStatus;
    delete item.ProjectStatus;
    return item;
  }

  private returnUrl: string = '';

  constructor(
    private actions$: Actions,
    private team$: TeamService,
    private router: Router,
    private notifier: NotifierService,
    private store: Store<AppState>
  ) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.returnUrl = event.url;
      }
    });
  }
}
