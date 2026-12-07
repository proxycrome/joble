import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobLogRoutingModule } from './job-log-routing.module';
import { JobLogComponent } from './job-log.component';
import { ActivityLogComponent } from './pages/activity-log/activity-log.component';
import { SharedModule } from '../../../shared/shared.module';
import { PpComponentsModule } from '../pp-components/pp-components.module';
import { ActivityLogEffects } from '@effects/activity-log.effects';
import { EffectsModule } from '@ngrx/effects';
import { ChartElementsModule } from '../../../shared/components/chart-elements/chart-elements.module';


@NgModule({
  declarations: [
    JobLogComponent,
    ActivityLogComponent
  ],
  imports: [
    CommonModule,
    JobLogRoutingModule,
    PpComponentsModule,
    SharedModule,
    ChartElementsModule,
    EffectsModule.forFeature([
      ActivityLogEffects,
    ])
  ]
})
export class JobLogModule { }
