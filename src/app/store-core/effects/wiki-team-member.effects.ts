import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as WikiTeamMemberActions from '@store/wiki-team-member/wiki-team-member.actions';
import { catchError, map, mergeMap, of } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { WikiService } from 'src/app/suite/features/shared/services/wiki.service';

@Injectable()
export class WikiTeamMemberEffects {
  $fetchWikiTeamMembers = createEffect(() =>
    this.actions$.pipe(
      ofType(WikiTeamMemberActions.fetchWikiTeamMember),
      mergeMap(({ filter, page, pageSize }) => {
        this.notifier.loading.next(true);
        return this.wikiService
          .fetchTeamMembersWithAccess(page, pageSize, filter)
          .pipe(
            map((response) => {
              this.notifier.loading.next(false);
              if (page === 1) {
                this.store.dispatch(
                  WikiTeamMemberActions.clearWikiTeamMembers()
                );
              }
              return WikiTeamMemberActions.fetchWikiTeamMembersSuccess({
                filter,
                page,
                pageSize,
                members: response.Data.Items,
                totalCount: response.Data.Pagination.TotalCount,
                totalPage: response.Data.Pagination.TotalPages,
                hasMore: response.Data.Pagination.HasNext,
              });
            }),
            catchError((error) => {
              this.notifier.loading.next(false);
              return of(
                WikiTeamMemberActions.fetchWikiTeamMembersFailure({
                  error: httpErrorMessage(error),
                })
              );
            })
          );
      })
    )
  );

  $updateWikiTeamMembersAccess = createEffect(() =>
    this.actions$.pipe(
      ofType(WikiTeamMemberActions.updateWikiTeamMembersAccess),
      mergeMap(({ request }) => {
        this.notifier.loading.next(true);
        return this.wikiService.updateTeamMembersAccess(request).pipe(
          map((response) => {
            this.notifier.loading.next(false);
            return WikiTeamMemberActions.updateWikiTeamMembersAccessSuccess({
              update: request.AccessUpdates,
            });
          }),
          catchError((error) => {
            this.notifier.loading.next(false);
            return of(
              WikiTeamMemberActions.updateWikiTeamMembersAccessFailure({
                error: httpErrorMessage(error),
              })
            );
          })
        );
      })
    )
  );
  constructor(
    private readonly actions$: Actions,
    private readonly notifier: NotifierService,
    private readonly store: Store,
    private readonly wikiService: WikiService
  ) {}
}
