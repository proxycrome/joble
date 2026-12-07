import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BookingRoutingModule } from './booking-routing.module';
import { SessionComponent } from './session/session.component';
import { LayoutComponent } from './layout/layout.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { QuestionnaireComponent } from './questionnaire/questionnaire.component';
import { ConfirmSummaryComponent } from './confirm-summary/confirm-summary.component';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { AllBookingComponent } from './all-booking/all-booking.component';
import { RescheduleComponent } from './reschedule/reschedule.component';
import { CancelBookingComponent } from './cancel-booking/cancel-booking.component';
import { FormViewerComponent } from '../suite/features/shared/components/form-elements/form-viewer/form-viewer.component';
import { FormTelInputComponent } from '../suite/features/shared/components/form-elements/form-tel-input/form-tel-input.component';
import { FirstLetterCapitalizeDirective } from '../suite/features/shared/directives/first-letter-capitalize.directive';
import { PageLoadingComponent } from '../suite/features/shared/components/states/page-loading/page-loading.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { CustomStateComponent } from '../suite/features/shared/components/states/custom-state/custom-state.component';

@NgModule({
  declarations: [
    SessionComponent,
    LayoutComponent,
    QuestionnaireComponent,
    ConfirmSummaryComponent,
    AllBookingComponent,
    RescheduleComponent,
    CancelBookingComponent,
  ],

  imports: [
    CommonModule,
    BookingRoutingModule,
    FormsModule,
    ClipboardModule,
    FormViewerComponent,
    FormTelInputComponent,
    FirstLetterCapitalizeDirective,
    PageLoadingComponent,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatDatepickerModule,
    MatIconModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatSnackBarModule,
    MatChipsModule,
    CustomStateComponent,
  ],
})
export class BookingModule {}
