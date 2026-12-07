import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, tap } from 'rxjs/operators';
// import { HubConnectionBuilder, HubConnection } from '@microsoft/signalr';
// import { newNotificationReceived } from '@store/notification/notification.actions';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr/dist/esm';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { EMPTY, of } from 'rxjs';
import * as notificationActions from '@store/notification';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import { Store } from '@ngrx/store';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';


@Injectable()
export class NotificationEffects {

  private hubConnection: HubConnection;
  API_BASE_URL = 'api';

  constructor(
    private actions$: Actions,
    private $base: BaseUrlService,
    private store$: Store,
    private notifier$: NotifierService) {

    this.API_BASE_URL = this.$base.getURL();

    this.hubConnection = new HubConnectionBuilder()
      .withUrl('https://web.jobpro.app/notificationHub')
      .build();

    // this.notifier$.startConnection()

    setTimeout(() => {

    }, 2000);
  }

  // notificationReceived$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(notificationActions.newNotificationReceived),
  //     tap(action => this.notifier$.askServerListener()),
  //     // mergeMap(() =>
  //     //   this.store$.dispatch(notificationActions.fetchNotifications());

  //     // ),
  //     catchError((error: any) => {
  //       console.error('signalr', error);
  //       return EMPTY
  //     }),
  //   ),
  //   { dispatch: false }
  // );


  loadNotifications$ = createEffect(() =>
    this.actions$.pipe(
      ofType(notificationActions.loadNotifications),
      mergeMap(() =>
        this.notifier$.getNotifications().pipe(
          map(notifications => notificationActions.loadNotificationsSuccess({ notifications })),
          catchError(error => of(notificationActions.loadNotificationsFailure({ error: httpErrorMessage(error) })))
        )
      )
    )
  );

  markAsRead$ = createEffect(() =>
    this.actions$.pipe(
      ofType(notificationActions.markAsRead),
      mergeMap(({ notificationId }) =>
        this.notifier$.markNofications(notificationId).pipe(
          map(() => notificationActions.markAsReadSuccess({ notificationId })),
          catchError(error => of(notificationActions.markAsReadFailure({ error: httpErrorMessage(error) })))
        )
      )
    )
  );


  



  ngOnDestroy(): void {
    this.hubConnection.off("askServerResponse")
  }
}
