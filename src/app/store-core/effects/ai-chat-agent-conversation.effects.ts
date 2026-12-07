import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  addChatAgentMessage,
  addChatAgentMessages,
  clearChatAgentMessages,
} from '@store/ai-chat-agent-message.store/ai-chat-agent-message.actions';
import * as ChatAgentActions from '@store/ai-chat-agent.store/ai-chat-agent-conversation.actions';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { catchError, map, mergeMap, of } from 'rxjs';
import { Chat } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { ChatAgentMessage } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { AiChatAgentService } from 'src/app/suite/features/shared/services/ai-chat-agent.service';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AiChatagentConversationEffects {
  $createConversation = createEffect(() =>
    this.actions$.pipe(
      ofType(ChatAgentActions.createChatAgentConversation),
      mergeMap(({ request }) => {
        return this.chatAgentService.startConversation(request.title).pipe(
          map((response) => {
            return ChatAgentActions.createChatAgentConversationSuccess({
              conversation: response,
            });
          }),
          catchError((error) =>
            of(
              ChatAgentActions.createChatAgentConversationFailure({
                error: httpErrorMessage(error),
              })
            )
          )
        );
      })
    )
  );

  $fetchConversationById = createEffect(() =>
    this.actions$.pipe(
      ofType(ChatAgentActions.fetchChatAgentConversationById),
      mergeMap(({ id }) => {
        return this.chatAgentService.fetchConversationById(id).pipe(
          map((response) => {
            this.store.dispatch(clearChatAgentMessages());
            this.store.dispatch(
              addChatAgentMessages({
                messages: response.messages,
                conversationId: id,
              })
            );

            return ChatAgentActions.fetchChatAgentConversationByIdSuccess({
              conversation: response,
              id,
            });
          }),
          catchError((error) =>
            of(
              ChatAgentActions.fetchChatAgentConversationByIdFailure({
                error: httpErrorMessage(error),
              })
            )
          )
        );
      })
    )
  );

  $fetchConversations = createEffect(() =>
    this.actions$.pipe(
      ofType(ChatAgentActions.fetchChatAgentConversations),
      mergeMap(({ skip, limit, filters }) => {
        return this.chatAgentService
          .fetchConversations(skip, limit, filters)
          .pipe(
            map((response) => {
              if (skip === 0) {
                this.store.dispatch(ChatAgentActions.clearConversations());
              }

              return ChatAgentActions.fetchChatAgentConversationsSuccess({
                conversations: response.conversations ?? [],
              });
            }),
            catchError((error) =>
              of(
                ChatAgentActions.fetchChatAgentConversationsFailure({
                  error: httpErrorMessage(error),
                })
              )
            )
          );
      })
    )
  );

  $addConversationMessage = createEffect(() =>
    this.actions$.pipe(
      ofType(ChatAgentActions.sendChatAgentConversationMessage),
      mergeMap(({ request }) => {
        return this.chatAgentService.sendPrompt(request).pipe(
          map((response) => {
            const message: ChatAgentMessage = {
              content: response.response,
              created_at: moment().format(ISO_DATETIME_FORMAT),
              id: uuid(),
              role: 'assistant',
              sources: [],
              conversationId: request.conversation_id,
            };

            this.store.dispatch(addChatAgentMessage({ message }));
            return ChatAgentActions.sendChatAgentConversationMessageSuccess({
              message,
              conversation_id: request.conversation_id,
            });
          }),
          catchError((error) =>
            of(
              ChatAgentActions.sendChatAgentConversationMessageFailure({
                error: httpErrorMessage(error),
              })
            )
          )
        );
      })
    )
  );

  $deleteConversation = createEffect(() =>
    this.actions$.pipe(
      ofType(ChatAgentActions.deleteChatAgentConversation),
      mergeMap(({ id }) => {
        return this.chatAgentService.deleteConversation(id).pipe(
          map(() => {
            return ChatAgentActions.deleteChatAgentConversationSuccess({ id });
          }),
          catchError((error) => {
            this.toast.error(httpErrorMessage(error), 'Error');
            return of(
              ChatAgentActions.deleteChatAgentConversationFailure({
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
    private readonly chatAgentService: AiChatAgentService,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {}
}
