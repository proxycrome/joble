import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CallHistoryComponent } from './components/call-history/call-history.component';
import { SmsHistoryComponent } from './components/sms-history/sms-history.component';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { ContactHistoryComponent } from './contact-history.component';
import { CallHistoryCardComponent } from './components/call-history-card/call-history-card.component';
import { TimeFromNowPipe } from 'src/app/suite/features/shared/pipes/time-from-now.pipe';
import { SmsHistoryCardComponent } from './components/sms-history-card/sms-history-card.component';
import { ContactSmsModule } from '../contact-sms/contact-sms.module';
import { CallDurationComponent } from './components/call-duration/call-duration.component';

@NgModule({
  declarations: [
    CallHistoryComponent,
    SmsHistoryComponent,
    ContactHistoryComponent,
    CallHistoryCardComponent,
    SmsHistoryCardComponent,
    CallDurationComponent,
  ],
  imports: [CommonModule, SvgIconComponent, TimeFromNowPipe, ContactSmsModule],
  exports: [ContactHistoryComponent],
})
export class ContactHistoryModule {}
