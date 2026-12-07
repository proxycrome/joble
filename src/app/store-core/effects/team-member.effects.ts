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
import * as teamMemberActions from '@store/team-member.store';
import { TeamMemberService } from 'src/app/suite/features/shared/services/team-member.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';

@Injectable()
export class TeamMemberEffects {
  delayTime = 700;
  private returnUrl: string = '';

  constructor(
    private actions$: Actions,
    private teamMember$: TeamMemberService,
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

  loadTeamMembers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamMemberActions.fetchTeamMembers),
      tap(() => this.notifier.updateLoading(true)),
      exhaustMap(() =>
        this.teamMember$.loadTeamMembers().pipe(
          map((res) => {
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);
            this.store.dispatch(teamMemberActions.clearTeamMembers());
            return teamMemberActions.fetchTeamMembersSuccess({
              result: res.Data,
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(teamMemberActions.fetchTeamMembersFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  loadTeamMembersByTeamId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamMemberActions.fetchTeamMembersByTeamId),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ teamId }) =>
        this.teamMember$.fetchTeamMembersByTeamId(teamId).pipe(
          map((res) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return teamMemberActions.fetchTeamMembersByTeamIdSuccess({
              result: res.Data,
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(
              teamMemberActions.fetchTeamMembersByTeamIdFailure({ err: httpErrorMessage(err) })
            );
          })
        )
      )
    )
  );

  inviteTeamMembersToTeam$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamMemberActions.inviteTeamMemberToTeam),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ invitePayload }) =>
        this.teamMember$.addExternalteammembers(invitePayload).pipe(
          map((res: any) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return teamMemberActions.inviteTeamMemberToTeamSuccess({ res });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(teamMemberActions.inviteTeamMemberToTeamFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  inviteTeamMembersToTenant$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamMemberActions.inviteTeamMemberToTenant),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ invitePayload }) =>
        this.teamMember$.inviteExternalUsers(invitePayload).pipe(
          map((res: any) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);
            return teamMemberActions.inviteTeamMemberToTenantSuccess({ res });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(
              teamMemberActions.inviteTeamMemberToTenantFailure({ err: httpErrorMessage(err) })
            );
          })
        )
      )
    )
  );

  deleteTeamMember$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamMemberActions.removeTeamMember),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ id }) =>
        this.teamMember$.deleteTeamMember(id).pipe(
          map((res) => {
            console.log(res);
            setTimeout(() => {
              this.notifier.updateLoading(false);
            }, this.delayTime);

            return teamMemberActions.removeTeamMemberSuccess({
              success: true,
              message: 'TeamMember deleted successfully',
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(teamMemberActions.removeTeamMemberFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  teamMemberAdapter(teamMember: any) {
    let item = teamMember;

    item.TeamMemberId = item.ProjectId;
    delete item.ProjectId;
    item.teamMemberMgmt_TeamMemberUsers = item.projectMgmt_ProjectUsers;
    delete item.projectMgmt_ProjectUsers;
    item.TeamMemberTriggers = item.ProjectTriggers;
    delete item.ProjectTriggers;
    item.TagIds = item.ProjectTags;
    delete item.ProjectTags;
    item.TeamMemberFiles = item.ProjectFiles;
    delete item.ProjectFiles;
    item.Status = item.ProjectStatus;
    delete item.ProjectStatus;
    return item;
  }
}
