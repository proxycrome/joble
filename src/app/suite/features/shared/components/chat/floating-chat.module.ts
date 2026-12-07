import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatComponent } from './components/chat/chat.component';
import { ChatsComponent } from './components/chats/chats.component';
import { ChatBotComponent } from './components/chat-bot/chat-bot.component';
import { ChatBotMainComponent } from './components/chat-bot-main/chat-bot-main.component';
import { ChatCircleComponent } from './components/chat-circle/chat-circle.component';
import { ChatPersonalComponent } from './components/chat-personal/chat-personal.component';
import { FloatingChatMainComponent } from './floating-chat-main/floating-chat-main.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { ChatItemComponent } from './components/chat-item/chat-item.component';
import { AvatarModule } from '../avatar/avatar.module';
import { ChatMessageComponent } from './components/chat-message/chat-message.component';
import { TextEditorModule } from '../text-editor/text-editor.module';
import { FileModule } from '../file/file.module';
import { ContactComponent } from './components/contact/contact.component';
import { ScheduleMessageComponent } from './modals/schedule-message/schedule-message.component';
import { CreateChannelComponent } from './modals/create-channel/create-channel.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormElementsModule } from '../form-elements/form-elements.module';
import { SharedChatModule } from './shared-chat.module';
import { SharedDirectiveModule } from '../../directives/shared-directive.module';
import { CustomElementModule } from '../../elements/custom-element.module';
import { SharedPipeModule } from '../../pipes/shared-pipe.module';
import { CallLogComponent } from '../call/call-log/call-log.component';
import { EmojiPickerComponent } from '../emoji-picker/emoji-picker.component';
import { ChatMessageDeletedComponent } from './components/chat-message-deleted/chat-message-deleted.component';

const components = [
  ChatBotComponent,
  ChatCircleComponent,
  ChatPersonalComponent,
  ChatsComponent,
  ChatComponent,
  ChatBotMainComponent,
  FloatingChatMainComponent,
  ScheduleMessageComponent,
  CreateChannelComponent,
];

@NgModule({
  declarations: [...components, ChatItemComponent, ContactComponent],
  imports: [
    CommonModule,
    NgMaterialModule,
    AvatarModule,
    TextEditorModule,
    FileModule,
    FormElementsModule,
    FormsModule,
    ReactiveFormsModule,
    SharedChatModule,
    SharedDirectiveModule,
    SharedPipeModule,
    CustomElementModule,
    CallLogComponent,
    EmojiPickerComponent,
    ChatMessageDeletedComponent,
    // ChatMessageComponent,
  ],
  exports: [...components],
})
export class FloatingChatModule {}
