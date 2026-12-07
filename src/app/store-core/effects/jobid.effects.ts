import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, map, catchError, of } from 'rxjs';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import * as jobidActions from '@store/jobid.store';
import * as TeamMemberStore from '@store/team-member.store';
import { Store } from '@ngrx/store';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';

@Injectable()
export class JobIdEffects {
  getUserJobIdProfile = createEffect(() =>
    this.actions$.pipe(
      ofType(jobidActions.getUserJobIdProfile),
      switchMap(({}) =>
        this.user$.getUserProfileJobId().pipe(
          map((res) => {
            const { user, auth_user_id } = res.data;
            if (user && user.picture) {
              this.store.dispatch(
                TeamMemberStore.updateTeamMember({
                  update: {
                    changes: { ProfilePictureUrl: user.picture },
                    id: auth_user_id,
                  },
                })
              );
            }
            // setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
            return jobidActions.getUserJobIdProfileSuccess({
              result: res.data,
            });
          }),
          catchError((err) => {
            return of(jobidActions.getUserJobIdProfileFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private store: Store,
    private user$: UserService
  ) {}
}
