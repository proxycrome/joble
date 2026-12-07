import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OutboundCallDashboardComponent } from './components/outbound-call-dashboard/outbound-call-dashboard.component';
import { OutboundCallFormComponent } from './components/outbound-call-form/outbound-call-form.component';
import { OutboundCallManagerComponent } from './outbound-call-manager.component';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { OutboundCallCardComponent } from './components/outbound-call-card/outbound-call-card.component';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { SharedModule } from 'src/app/suite/features/shared/shared.module';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SharedPipeModule } from 'src/app/suite/features/shared/pipes/shared-pipe.module';
import { RouterLink } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';

@NgModule({
  declarations: [
    OutboundCallDashboardComponent,
    OutboundCallFormComponent,
    OutboundCallManagerComponent,
    OutboundCallCardComponent,
  ],
  exports: [OutboundCallManagerComponent],
  imports: [
    CommonModule,
    SvgIconComponent,
    SharedModule,
    AvatarModule,
    FormElementsModule,
    MatFormFieldModule,
    MatOptionModule,
    MatSelectModule,
    ReactiveFormsModule,
    FormsModule,
    MatProgressSpinnerModule,
    SharedPipeModule,
    RouterLink,
    MatMenuModule,
  ],
})
export class OutboundCallManagerModule {}
