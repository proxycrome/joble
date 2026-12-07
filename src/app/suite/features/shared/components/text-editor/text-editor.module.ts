import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { EditorComponent } from './components/editor/editor.component';
import { FileModule } from '../file/file.module';
import { EmojiModule } from '@ctrl/ngx-emoji-mart/ngx-emoji';
import { PickerModule } from '@ctrl/ngx-emoji-mart';
import { MentionModule } from 'angular-mentions';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedDirectiveModule } from '../../directives/shared-directive.module';
import { SharedPipeModule } from '../../pipes/shared-pipe.module';
import { EmojiPickerComponent } from '../emoji-picker/emoji-picker.component';
import { AvatarModule } from '../avatar/avatar.module';
import { QuillModule } from 'ngx-quill';
import { AudioRecorderComponent } from '../audio-recorder/audio-recorder.component';
import { ReplyMessageComponent } from '../chat/components/reply-message/reply-message.component';
import { SafePipe } from '../../pipes/safe.pipe';
import { TextEditorComponent } from './components/text-editor/text-editor.component';

const components = [EditorComponent];

@NgModule({
  declarations: [...components, TextEditorComponent],
  imports: [
    CommonModule,
    NgMaterialModule,
    FileModule,
    EmojiModule,
    PickerModule,
    MentionModule,
    ReactiveFormsModule,
    SharedDirectiveModule,
    SharedPipeModule,
    EmojiPickerComponent,
    AvatarModule,
    FormsModule,
    AudioRecorderComponent,
    QuillModule.forRoot({ theme: 'snow', placeholder: 'Write something' }),
    ReplyMessageComponent,
    SafePipe,
  ],
  exports: components,
})
export class TextEditorModule {}
