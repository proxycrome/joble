import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  fetchChatFiles,
  fetchChatFilesFailure,
  fetchChatFilesSuccess,
  fetchUserChatFiles,
  fetchUserChatFilesFailure,
  fetchUserChatFilesSuccess,
} from '@store/chat-file.store';
import { addMessages } from '@store/chat-message';
import { catchError, map, mergeMap, of, tap } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Injectable()
export class ChatFileEffects {
  fetchUserChatFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(fetchUserChatFiles),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ chatId, userId }) =>
        this.chatService.getChatUserFiles(chatId, userId).pipe(
          map((response) => {
            this.notifier.updateLoading(false);
            return fetchUserChatFilesSuccess({ response });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(fetchUserChatFilesFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  fetchChatFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(fetchChatFiles),
      tap(() => this.notifier.updateLoading(true)),
      mergeMap(({ chatId }) =>
        this.chatService.getChatFiles(chatId).pipe(
          map((messages) => {
            this.notifier.updateLoading(false);
            // return fetchChatFilesSuccess({
            //   response: response.map((file) => ({ chatId, file, userId: '' })),
            // });
            return addMessages({ messages });
          }),
          catchError((err) => {
            this.notifier.updateLoading(false);
            return of(fetchChatFilesFailure({ err: httpErrorMessage(err) }));
          })
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private readonly chatService: ChatService,
    private readonly notifier: NotifierService
  ) {}
}
