import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { SharedPipeModule } from '../../pipes/shared-pipe.module';
import { AvatarModule } from '../avatar/avatar.module';
import { FileModule } from '../file/file.module';
import { FormElementsModule } from '../form-elements/form-elements.module';
import { TextEditorModule } from '../text-editor/text-editor.module';
import { BotChatCommandComponent } from './components/bot-chat-command/bot-chat-command.component';
import { BotChatMessageComponent } from './components/bot-chat-message/bot-chat-message.component';
import { ChatEmptyStateComponent } from './components/chat-empty-state/chat-empty-state.component';
import { ChatMenuComponent } from './components/chat-menu/chat-menu.component';
import { ChatStatusBarComponent } from './components/chat-status-bar/chat-status-bar.component';
import { ConnectionStatusComponent } from './components/connection-status/connection-status.component';
import { EditMessageCardComponent } from './components/edit-message-card/edit-message-card.component';
import { JoinChatComponent } from './components/join-chat/join-chat.component';
import { MessageSuggestionComponent } from './components/message-suggestion/message-suggestion.component';
import { ParentMessageComponent } from './components/parent-message/parent-message.component';
import { PinnedMessageLogComponent } from './components/pinned-message-log/pinned-message-log.component';
import { ReactionComponent } from './components/reaction/reaction.component';
import { SystemChatMessageComponent } from './components/system-chat-message/system-chat-message.component';
import { TypingUserComponent } from './components/typing-user/typing-user.component';
import { GroupToCircleComponent } from './modals/group-to-circle/group-to-circle.component';
import { BotMeetingCardComponent } from './components/bot-meeting-card/bot-meeting-card.component';
import { BotTodoCardComponent } from './components/bot-todo-card/bot-todo-card.component';
import { ChatMessageComponent } from './components/chat-message/chat-message.component';
import { ChatMessagesComponent } from './components/chat-messages/chat-messages.component';

const components = [
  ChatEmptyStateComponent,
  JoinChatComponent,
  MessageSuggestionComponent,
  BotChatCommandComponent,
  BotChatMessageComponent,
  GroupToCircleComponent,
  ConnectionStatusComponent,
  ChatStatusBarComponent,
  BotMeetingCardComponent,
  BotTodoCardComponent,
];
@NgModule({
  declarations: components,
  exports: [
    ...components,
    ReactionComponent,
    PinnedMessageLogComponent,
    ChatMenuComponent,
    EditMessageCardComponent,
    ParentMessageComponent,
    ChatMessageComponent,
    SystemChatMessageComponent,
    ChatMessagesComponent,
  ],
  imports: [
    CommonModule,
    NgMaterialModule,
    AvatarModule,
    TextEditorModule,
    FileModule,
    FormElementsModule,
    FormsModule,
    ReactiveFormsModule,
    SharedPipeModule,
    TypingUserComponent,
    PinnedMessageLogComponent,
    ChatMenuComponent,
    ReactionComponent,
    EditMessageCardComponent,
    ParentMessageComponent,
    ChatMessageComponent,
    SystemChatMessageComponent,
    ChatMessagesComponent,
  ],
})
export class SharedChatModule {}
