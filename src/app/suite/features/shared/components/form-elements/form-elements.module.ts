import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchboxComponent } from './searchbox/searchbox.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { FormSelectComponent } from './form-select/form-select.component';
import { SwitchComponent } from './switch/switch.component';
import { FormDatepickerComponent } from './form-datepicker/form-datepicker.component';
import { CustomTimeEstimateComponent } from '../custom-time-estimate/custom-time-estimate.component';
import { FormTimepickerComponent } from './form-timepicker/form-timepicker.component';
import { NgxMatTimepickerModule } from 'ngx-mat-timepicker';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { FormsModule } from '@angular/forms';
import { FormSelectSearchComponent } from './form-select-search/form-select-search.component';
import { FormInputComponent } from './form-input/form-input.component';
import { SharedDirectiveModule } from '../../directives/shared-directive.module';
import { FormCheckboxComponent } from './form-checkbox/form-checkbox.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FirstLetterCapitalizeDirective } from '../../directives/first-letter-capitalize.directive';

const components = [
  SearchboxComponent,
  FormSelectComponent,
  FormDatepickerComponent,
  FormSelectSearchComponent,
  FormTimepickerComponent,
  SwitchComponent,
  FormInputComponent,
  FormCheckboxComponent,
  CustomTimeEstimateComponent,
];

@NgModule({
  declarations: components,
  exports: components,
  imports: [
    CommonModule,
    NgMaterialModule,
    NgxMatTimepickerModule,
    TimepickerModule,
    FormsModule,
    SharedDirectiveModule,
    MatTooltipModule,
    FirstLetterCapitalizeDirective,
  ],
})
export class FormElementsModule {}
