import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobNotificationRoutingModule } from './job-notification-routing.module';
import { MainNotificationPageComponent } from './pages/main-notification-page/main-notification-page.component';
import { NotificationDialogComponent } from './pages/notification-dialog/notification-dialog.component';
import { MainCardComponent } from './components/main-card/main-card.component';
import { DialogCardComponent } from './components/dialog-card/dialog-card.component';
import { SharedModule } from '../../../shared/shared.module';
import { PpComponentsModule } from '../pp-components/pp-components.module';
import { JobNotificationComponent } from './job-notification.component';
import { EffectsModule } from '@ngrx/effects';
import { NotificationEffects } from '@effects/notification.effects';
import { TimeFromNowPipe } from '../../../shared/pipes/time-from-now.pipe';

const exportedClasses = [];

@NgModule({
  declarations: [
    JobNotificationComponent,
    MainNotificationPageComponent,
    MainCardComponent,
  ],
  imports: [
    CommonModule,
    JobNotificationRoutingModule,
    PpComponentsModule,
    SharedModule,
    EffectsModule.forFeature(NotificationEffects),
    TimeFromNowPipe,
  ],
  // exports: exportedClasses
})
export class JobNotificationModule {}
