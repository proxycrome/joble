import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactSmsComponent } from './contact-sms.component';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { EmojiPickerComponent } from 'src/app/suite/features/shared/components/emoji-picker/emoji-picker.component';
import { SmsMessageComponent } from './components/sms-message/sms-message.component';
import { TestIdDirective } from 'src/app/suite/features/shared/directives/test-id.directive';

@NgModule({
  declarations: [ContactSmsComponent, SmsMessageComponent],
  exports: [ContactSmsComponent],
  imports: [
    CommonModule,
    SvgIconComponent,
    EmojiPickerComponent,
    TestIdDirective,
  ],
})
export class ContactSmsModule {}
