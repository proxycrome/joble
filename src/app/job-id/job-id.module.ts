import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobIdComponent } from './job-id.component';
import { JobIdRoutingModule } from './job-id.routing.module';
import { TopbarComponent } from './topbar/topbar.component';
import { PpComponentsModule } from '../suite/features/product-packages/features/pp-components/pp-components.module';
import { NgMaterialModule } from '../ng-material/ng-material.module';
import { FormsModule } from '@angular/forms';
import { SecurityComponent } from './security/security.component';
import { SafePipe } from '../suite/features/shared/pipes/safe.pipe';
import { LocalizationComponent } from './localization/localization.component';
import { ActivityLogComponent } from './activity-log/activity-log.component';
import { LogFilterComponent } from './log-filter/log-filter.component';
import { InitialsPipe } from '../suite/features/product-packages/features/chat/components/initial-pipe.pipe.ts.pipe';
import { SharedModule } from '../suite/features/shared/shared.module';


const settingsComponents = [
    JobIdComponent,
    SecurityComponent,
    LocalizationComponent,
    ActivityLogComponent,
    LogFilterComponent,
]
@NgModule({
  declarations: [
    TopbarComponent,
    ...settingsComponents,
  ],
  exports: [
    ...settingsComponents,
  ],
  imports: [
    CommonModule,
    JobIdRoutingModule,
    PpComponentsModule,
    SharedModule,
    NgMaterialModule,
    FormsModule,
    SafePipe,
  ]
})
export class JobIdModule { }
