import { NgModule } from '@angular/core';
import {
  NgFor,
  NgIf,
  NgSwitch,
  NgSwitchCase,
  NgTemplateOutlet,
} from '@angular/common';
import { BookingFormComponent } from './components/booking-form/booking-form.component';
import { BookingInformationComponent } from './components/booking-information/booking-information.component';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { SharedPipeModule } from 'src/app/suite/features/shared/pipes/shared-pipe.module';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SharedDirectiveModule } from 'src/app/suite/features/shared/directives/shared-directive.module';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { FirstLetterCapitalizeDirective } from 'src/app/suite/features/shared/directives/first-letter-capitalize.directive';
import { FormViewerComponent } from 'src/app/suite/features/shared/components/form-elements/form-viewer/form-viewer.component';
import { BookingWizardComponent } from './components/booking-wizard/booking-wizard.component';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';

const exportedComponents = [
  BookingFormComponent,
  BookingInformationComponent,
  BookingWizardComponent,
];

@NgModule({
  declarations: [...exportedComponents],
  exports: exportedComponents,
  imports: [
    AvatarModule,
    ClipboardModule,
    FirstLetterCapitalizeDirective,
    FormsModule,
    FormViewerComponent,
    MatChipsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatGridListModule,
    MatIconModule,
    MatInputModule,
    MatNativeDateModule,
    MatOptionModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    NgFor,
    NgIf,
    NgSwitch,
    NgSwitchCase,
    NgTemplateOutlet,
    ReactiveFormsModule,
    SharedDirectiveModule,
    SharedPipeModule,
    SvgIconComponent,
  ],
})
export class BookingModule {}
