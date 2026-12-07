import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as ContactGroupActions from '@store/contact-group.store/contact-group.actions';
import { catchError, finalize, map, mergeMap, of } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { PhoneBookService } from 'src/app/suite/features/shared/services/phone-book.service';

@Injectable()
export class ContactGroupEffects {
  $fetchUserContactGroups = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactGroupActions.fetchUserContactGroups),
      mergeMap(({ page, pageSize }) => {
        this.notifier.loading.next(true);
        return this.phoneBookService.getUserContactGroups(page, pageSize).pipe(
          finalize(() => this.notifier.loading.next(false)),
          map((response) => {
            if (page === 1) {
              this.store.dispatch(ContactGroupActions.clearContactGroups());
            }
            return ContactGroupActions.fetchUserContactGroupsSuccess({
              groups: response.Data.Groups,
              totalCount: response.Data.TotalCount,
            });
          }),
          catchError((err) =>
            of(
              ContactGroupActions.fetchUserContactGroupsFailure({
                error: httpErrorMessage(err),
              })
            )
          )
        );
      })
    )
  );

  $createContactGroup = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactGroupActions.createContactGroup),
      mergeMap(({ request }) => {
        return this.phoneBookService.createContactGroup(request).pipe(
          map((response) => {
            return ContactGroupActions.createContactGroupSuccess({
              group: response.Data,
            });
          }),
          catchError((err) =>
            of(
              ContactGroupActions.createContactGroupFailure({
                error: httpErrorMessage(err),
              })
            )
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly notifier: NotifierService,
    private readonly phoneBookService: PhoneBookService,
    private readonly store: Store
  ) {}
}
