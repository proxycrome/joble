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
import * as AiActions from '@store/ai-avatar.store';
import { environment } from 'src/environments/environments';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';

@Injectable()
export class AiEffects {
  // delayTime = 700;

    getAvatarCharacter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiActions.fetchAvatarCharacter),
      switchMap(() =>
        this.aiService$.fetchAvatarCharacter().pipe(
          map(({ data }) => AiActions.fetchAvatarCharacterSuccess({ data })),
          catchError((error) =>
            of(AiActions.fetchAvatarCharacterFailure({ err: error.message }))
          )
        )
      )
    )
  );

  getHairStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiActions.fetchHairStyle),
      switchMap(() =>
        this.aiService$.fetchHairStyles().pipe(
          map((data) => AiActions.fetchHairstyleSuccess({ data })),
          catchError((error) =>
            of(AiActions.fetchHairstyleFailure({ err: error.message }))
          )
        )
      )
    )
  );

  getGlsses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiActions.fetchGlasses),
      switchMap(() =>
        this.aiService$.fetchGlasses().pipe(
          map((data) => AiActions.fetchGlassesSuccess({ data })),
          catchError((error) =>
            of(AiActions.fetchGlassesFailure({ err: error.message }))
          )
        )
      )
    )
  );

  updateAvatarCharacter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiActions.updateAvatarCharacter),
      switchMap(({ avatar }) =>
        this.aiService$.updateAvatarCharacter(avatar).pipe(
          map(() => AiActions.updateAvatarCharacterSuccess()),
          catchError((error) =>
            of(AiActions.updateAvatarCharacterFailure({ err: error.message }))
          )
        )
        )
    ))

    private returnUrl: string = '';

  constructor(
    private actions$: Actions,
    private aiService$: AiOnboardingService,
    private notifier: NotifierService,
    private router: Router,
    private store: Store<AppState>
  ) {
    // this.router.events.subscribe(event => {
    //     if (event instanceof NavigationEnd) {
    //     this.returnUrl = event.url;
    //     }
    // });
  }
}
