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
import * as teamMemberActions from '@store/team-member-skills.store';
import { TeamMemberService } from 'src/app/suite/features/shared/services/team-member.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Injectable()
export class TeamMembersWithSkillsEffects {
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

  loadTeamMembersWithSkills$ = createEffect(() =>
    this.actions$.pipe(
      ofType(teamMemberActions.fetchTeamMembersWithSkills),
      tap(() => this.notifier.updateLoading(true)),
      exhaustMap(() =>
        this.teamMember$.loadTeamMembersWithSkills().pipe(
          map((res) => {
            console.log({ res: res.data });
            
            this.store.dispatch(teamMemberActions.clearTeamMembersWithSkills());
            return teamMemberActions.fetchTeamMembersWithSkillsSuccess({
              result: res.data,
            });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(teamMemberActions.fetchTeamMembersWithSkillsFailure({ err }));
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
