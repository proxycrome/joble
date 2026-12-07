import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as ContactStore from '@store/contact.store';
import { catchError, map, mergeMap, of } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { PhoneBookService } from 'src/app/suite/features/shared/services/phone-book.service';

@Injectable()
export class ContactEffects {
  public fetchAllContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactStore.fetchAllContacts),
      mergeMap(({ page, pageSize, userIds }) => {
        return this.phoneBookService
          .getAllContacts(page, pageSize, userIds)
          .pipe(
            map((response) => {
              if (page === 1) this.store.dispatch(ContactStore.clearContacts());
              return ContactStore.fetchAllContactsSuccess({
                contacts: response.Data.Contacts,
                page: response.Data.PageNumber,
                totalPages: response.Data.TotalPages,
                totalCount: response.Data.TotalCount,
              });
            }),
            catchError((error) =>
              of(
                ContactStore.fetchAllContactsFailure({
                  error: httpErrorMessage(error),
                })
              )
            )
          );
      })
    )
  );

  public fetchUserContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactStore.fetchUserContacts),
      mergeMap(() => {
        return this.phoneBookService.getUserContacts().pipe(
          map((response) => {
            this.store.dispatch(ContactStore.clearContacts());
            return ContactStore.fetchUserContactsSuccess({
              contacts: response.Data,
            });
          }),
          catchError((error) =>
            of(
              ContactStore.fetchUserContactsFailure({
                error: httpErrorMessage(error),
              })
            )
          )
        );
      })
    )
  );

  public createContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactStore.createContact),
      mergeMap(({ request }) => {
        return this.phoneBookService.createContact(request).pipe(
          map((response) => {
            return ContactStore.createContactSuccess({
              contact: response.Data,
            });
          }),
          catchError((error) =>
            of(
              ContactStore.createContactFailure({
                error: httpErrorMessage(error),
              })
            )
          )
        );
      })
    )
  );

  public updateContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactStore.updateContact),
      mergeMap(({ request }) => {
        return this.phoneBookService.updateContact(request).pipe(
          map((response) => {
            return ContactStore.updateContactSuccess({
              contact: response.Data,
            });
          }),
          catchError((error) =>
            of(
              ContactStore.updateContactFailure({
                error: httpErrorMessage(error),
              })
            )
          )
        );
      })
    )
  );

  public deleteContact$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContactStore.deleteContact),
      mergeMap(({ id }) => {
        return this.phoneBookService.deleteContact(id).pipe(
          map((response) => {
            return ContactStore.deleteContactSuccess({
              id,
            });
          }),
          catchError((error) =>
            of(
              ContactStore.deleteContactFailure({
                error: httpErrorMessage(error),
              })
            )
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
