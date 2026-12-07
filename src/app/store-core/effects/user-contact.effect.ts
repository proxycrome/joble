import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  clearUserContacts,
  fetchUserContacts,
  fetchUserContactsFailure,
  fetchUserContactsSuccess,
} from '@store/user-contact.store';
import { catchError, map, mergeMap, of } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { PhoneBookService } from 'src/app/suite/features/shared/services/phone-book.service';

@Injectable()
export class UserContactEffects {
  $fetchUserContacts = createEffect(() =>
    this.actions$.pipe(
      ofType(fetchUserContacts),
      mergeMap(({ userId }) => {
        return this.phoneBookService.getUserAssignedPhonenumbers(userId).pipe(
          map((response) => {
            this.store.dispatch(clearUserContacts());
            return fetchUserContactsSuccess({ contacts: response.Data });
          }),
          catchError((error) =>
            of(fetchUserContactsFailure({ error: httpErrorMessage(error) }))
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly phoneBookService: PhoneBookService,
    private readonly store: Store
  ) {}
}
