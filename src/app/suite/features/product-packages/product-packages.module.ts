import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { NgMaterialModule } from './../../../ng-material/ng-material.module';

import { ProductPackagesRoutingModule } from './product-packages-routing.module';
import { ProductPackagesComponent } from './product-packages.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { JobNotificationModule } from './features/job-notification/job-notification.module';
import { SharedModule } from '../shared/shared.module';
import { EffectsModule } from '@ngrx/effects';
import { ProjectEffects } from '@effects/project.effects';
import { TodoEffects } from '@effects/todo.effects';

@NgModule({
  declarations: [ProductPackagesComponent],
  imports: [
    CommonModule,
    ProductPackagesRoutingModule,
    JobNotificationModule,
    NgMaterialModule,
    DragDropModule,
    SharedModule,
    NgxChartsModule,
    EffectsModule.forFeature([ProjectEffects, TodoEffects]),
  ],
})
export class ProductPackagesModule {
  constructor() {}
}
