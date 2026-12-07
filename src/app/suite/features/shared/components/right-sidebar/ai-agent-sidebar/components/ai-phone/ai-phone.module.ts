import { NgModule } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { AiPhoneComponent } from './ai-phone.component';
import { DialPadComponent } from './components/dial-pad/dial-pad.component';
import { SvgIconComponent } from '../../../../svg-icon/svg-icon.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AvatarModule } from '../../../../avatar/avatar.module';
import { OnGoingCallComponent } from './components/on-going-call/on-going-call.component';
import { NoPhoneNumberComponent } from './components/no-phone-number/no-phone-number.component';
import { NoCallCreditComponent } from './components/no-call-credit/no-call-credit.component';
import { FormTelInputComponent } from '../../../../form-elements/form-tel-input/form-tel-input.component';

@NgModule({
  declarations: [
    AiPhoneComponent,
    DialPadComponent,
    OnGoingCallComponent,
    NoPhoneNumberComponent,
    NoCallCreditComponent,
  ],
  exports: [AiPhoneComponent],
  imports: [
    CommonModule,
    SvgIconComponent,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    FormsModule,
    AvatarModule,
    JsonPipe,
    FormTelInputComponent,
    ReactiveFormsModule,
  ],
})
export class AiPhoneModule {}
