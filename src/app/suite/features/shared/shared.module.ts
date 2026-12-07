import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { FormButtonComponent } from './components/form-elements/form-button/form-button.component';
import { SelectTwoComponent } from './components/form-elements/select-two/select-two.component';
import { SelectComponent } from './components/form-elements/select/select.component';
import { SwitchComponent } from './components/form-elements/switch/switch.component';
import { UserProfileAvatarComponent } from './components/user-profile-avatar/user-profile-avatar.component';
import { ProductPackageLayoutComponent } from './layouts/product-package-layout/product-package-layout.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { AppTrayOneComponent } from './components/app-tray-one/app-tray-one.component';
import { AppTrayTwoComponent } from './components/app-tray-two/app-tray-two.component';
import { BackdropOneComponent } from './components/backdrop-one/backdrop-one.component';
import { FormDatepickerComponent } from './components/form-elements/form-datepicker/form-datepicker.component';
import { FormInputPillsComponent } from './components/form-elements/form-input-pills/form-input-pills.component';
import { FormInputComponent } from './components/form-elements/form-input/form-input.component';
import { FormSelectComponent } from './components/form-elements/form-select/form-select.component';
import { FormTextareaComponent } from './components/form-elements/form-textarea/form-textarea.component';
import { FormTimepickerComponent } from './components/form-elements/form-timepicker/form-timepicker.component';
import { GraphDateComponent } from './components/graph-date/graph-date.component';
import { GraphSelectComponent } from './components/graph-select/graph-select.component';
import { InitialsComponent } from './components/initials/initials.component';
import { StackedAvatarsComponent } from './components/stacked-avatars/stacked-avatars.component';
import { TablePaginationComponent } from './components/table-pagination/table-pagination.component';
import { TableSizeComponent } from './components/table-size/table-size.component';
import { ThreeDotsComponent } from './components/three-dots/three-dots.component';
import { DragDropDirective } from './directives/drag-drop.directive';
import { SafePipe } from './pipes/safe.pipe';
import { FormSelectSearchComponent } from './components/form-elements/form-select-search/form-select-search.component';
import { MatDialogModule } from '@angular/material/dialog';
import { ShareUrlModalComponent } from './components/share-url-modal/share-url-modal.component';
import { ProjectService } from './services/project.service';
import { SprintService } from './services/sprint.service';
import { TablePaginationTwoComponent } from './components/table-pagination-two/table-pagination-two.component';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';
import { SubDomainDirective } from './directives/subdomain.directive';
import { AuthCheckComponent } from './components/auth-check/auth-check.component';
import { DoubleDigit, TimeFilter } from './pipes/double-digit.pipe';
import { FormAmountInputComponent } from './components/form-elements/form-amount-input/form-amount-input.component';
import { InitialsPipe, TextWidthPipe } from './pipes/text-width.pipe';
import { FormShareableLinkComponent } from './components/form-elements/form-shareable-link/form-shareable-link.component';
import { MatFormPillsComponent } from './components/form-elements/mat-form-pills/mat-form-pills.component';
import { ModalLoadingComponent } from './components/states/modal-loading/modal-loading.component';
import { CustomStateComponent } from './components/states/custom-state/custom-state.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { DropdownComponent } from './components/dropdown/dropdown.component';
import { PageLoadingComponent } from './components/states/page-loading/page-loading.component';
import { FormAmountOnlyInputComponent } from './components/form-elements/form-amount-only-input/form-amount-only-input.component';
import { FormRateInputComponent } from './components/form-elements/form-rate-input/form-rate-input.component';
import { FormStepperButtonComponent } from './components/form-elements/form-stepper-button/form-stepper-button.component';
import { StackedAvatarsTwoComponent } from './components/stacked-avatars-two/stacked-avatars-two.component';
import { UserProfileAvatarTwoComponent } from './components/user-profile-avatar-two/user-profile-avatar-two.component';
import { ReportService } from './services/report.service';
import { DiscardDecimalPipe } from './pipes/discard-decimal.pipe';
import { PreserveDecimalPipe } from './pipes/preserve-decimal.pipe';
import { MultiSelectComponent } from './components/filter-elements/multi-select/multi-select.component';
import { PopoverOptionsComponent } from './components/filter-elements/popover-options/popover-options.component';
import { SelectCountryComponent } from './components/select-country/select-country.component';
import { SimpleEditorComponent } from './components/simple-editor/simple-editor.component';
import { BarChartComponent } from './components/bar-chart/bar-chart.component';
import { DoughnutChartComponent } from './components/doughnut-chart/doughnut-chart.component';
import { LineChart2Component } from './components/line-chart2/line-chart2.component';
import { CircularProgressBarComponent } from './components/circular-progress-bar/circular-progress-bar.component';
import { MatOulineFormComponent } from './components/form-elements/mat-ouline-form/mat-ouline-form.component';
import { PopoverMultiSwitchesComponent } from './components/filter-elements/popover-multi-switches/popover-multi-switches.component';
import { PopoverMultiTeamsComponent } from './components/filter-elements/popover-multi-teams/popover-multi-teams.component';
import { PopoverSingleOptionComponent } from './components/filter-elements/popover-single-option/popover-single-option.component';
import { ShareViaSocialMediaService } from './services/share-via-social-media.service';
// import { FloatingChatComponent } from './components/floating-chat/floating-chat.component';
// import { HyperlinkControlComponent } from '../product-packages/features/job-chat/components/hyperlink-control/hyperlink-control.component';
// import { FilePreviewComponent } from '../product-packages/features/job-chat/components/file-preview/file-preview.component';
// import { PickerModule } from '@ctrl/ngx-emoji-mart';
import { TimeAgoPipe } from './pipes/time-ago.pipe';
import { NotificationDialogComponent } from '../product-packages/features/job-notification/pages/notification-dialog/notification-dialog.component';
import { DialogCardComponent } from '../product-packages/features/job-notification/components/dialog-card/dialog-card.component';
import { ConfirmationModal } from './modals/confirmation-modal/confirmation-modal.component';
import { GenericModalContainer } from './modals/generic-modal-container/generic-modal-container.component';
import { MovablePanelComponent } from './modals/movable-panel/movable-panel.component';
import { PpComponentsModule } from '../product-packages/features/pp-components/pp-components.module';
import { SecondsToTimePipe } from './pipes/seconds-to-time.pipe';
// import { FilePreviewComponent as FilePreviewComponentV2 } from './components/file/components/file-preview/file-preview.component';
import { TimeFromNowPipe } from './pipes/time-from-now.pipe';
import { FormLocationComponent } from './components/form-elements/form-location/form-location.component';
// import { SbbTimeInputModule } from '@sbb-esta/angular/time-input';
import { NgxMatTimepickerModule } from 'ngx-mat-timepicker';
import { FloatingChatModule } from './components/chat/floating-chat.module';
import { AvatarModule } from './components/avatar/avatar.module';
import { TextEditorModule } from './components/text-editor/text-editor.module';
import { FileModule } from './components/file/file.module';
import { FormElementsModule } from './components/form-elements/form-elements.module';
import { OnlyNumberDirective } from './directives/only-number.directive';
import { AiOnboardingService } from './services/ai-onboarding.service';
import { AiOnboardingStep1Component } from './modals/ai-onboarding-modals/ai-onboarding-step1/ai-onboarding-step1.component';
import { AiOnboardingStep2Component } from './modals/ai-onboarding-modals/ai-onboarding-step2/ai-onboarding-step2.component';
import { AiOnboardingStep3Component } from './modals/ai-onboarding-modals/ai-onboarding-step3/ai-onboarding-step3.component';
import { ProfileSettingsComponent } from './components/profile-settings/profile-settings.component';
import { EmailSettingComponent } from './components/email-setting/email-setting.component';
import { SchedulerSettingComponent } from './components/scheduler-setting/scheduler-setting.component';
import { CreateProjectComponent } from './components/create-project/create-project.component';
import { DateRangePickerComponent } from './components/form-elements/date-range-picker/date-range-picker.component';
import { InputMatDropdownComponent } from './components/input-mat-dropdown/input-mat-dropdown.component';
import { InputMatChipsComponent } from './components/input-mat-chips/input-mat-chips.component';
import { MessageDialogModule } from './components/message-dialog/message-dialog.module';
import { AiEffects } from '@effects/ai-avatar.effects';
import { EffectsModule } from '@ngrx/effects';
import { LogoIconsComponent } from './components/logo-icons/logo-icons.component';
import { DashboardIconsComponent } from './components/dashboard-icons/dashboard-icons.component';
import { TourMatMenuModule } from 'ngx-ui-tour-md-menu';
import { SharedDirectiveModule } from './directives/shared-directive.module';
import { FormBuilderComponent } from './components/form-elements/form-builder/form-builder.component';
import { SharedPipeModule } from './pipes/shared-pipe.module';
import { TodoEffects } from '@effects/todo.effects';
import { TodoStatusEffects } from '@effects/todo-status.effects';
import { ProfileSettingModalComponent } from './modals/profile-setting-modal/profile-setting-modal.component';
import { SuccessfulMeetingCreationComponent } from '../product-packages/features/job-calendar/components/modal/successful-meeting-creation/successful-meeting-creation.component';
// import { UserEffects } from '@effects/user.effects';
import { JobIdEffects } from '@effects/jobid.effects';

//custom library
import { LayoutsModule } from 'jobpro-layouts';
import { ProfileBadgesComponent } from './components/profile-badges/profile-badges.component';
import { ScoreCardComponent } from './components/score-card/score-card.component';
import { ProfileInfoComponent } from './components/profile-info/profile-info.component';
import { SpeedBarComponent } from './components/speed-bar/speed-bar.component';
import { DashboardCircleProfileComponent } from './components/dashboard-circle-profile/dashboard-circle-profile.component';
import { UserStatusMenuComponent } from './components/user-status-menu/user-status-menu.component';
import { LeaderBoardComponent } from './components/leader-board/leader-board.component';
import { SuccessfulDomainVerifficationComponent } from './modals/successful-domain-veriffication/successful-domain-veriffication.component';
import { HorizontalCalendarComponent } from '../product-packages/features/jobble-calendar/components/horizontal-calendar/horizontal-calendar.component';
import { AssigneeComponent } from './components/assignee/assignee.component';
import { TagsComponent } from './components/tags/tags.component';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import {
  NgxDaterangepickerLocaleService,
  NgxDaterangepickerBootstrapModule,
} from 'ngx-daterangepicker-bootstrap';
import { CalendarPickerComponent } from './components/calendar/calendar-picker/calendar-picker.component';

import { CustomPaginatorComponent } from './components/custom-paginator/custom-paginator.component';
import { AuthEffects } from '@effects/auth.effects';
import { TimeEstimatePipe } from './pipes/time-estimate.pipe';
import { PriorityListComponent } from './components/priority-list/priority-list.component';
import { SharedAvatarModule } from './shared-avatar.module';
import { ExpiredDialogComponent } from './components/expired-dialog/expired-dialog.component';
import { FirstLetterCapitalizeDirective } from './directives/first-letter-capitalize.directive';
import { FirstLetterCapitalizePipe } from './pipes/first-letter-capitalize.pipe';
import { SearchboxUsersComponent } from './components/form-elements/searchbox-users/searchbox-users.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { CalendarPickerSingleComponent } from './components/calendar/calendar-picker-single/calendar-picker-single.component';

const exportedClasses = [
  ProductPackageLayoutComponent,
  // SwitchComponent,
  SelectComponent,
  UserProfileAvatarComponent,
  SelectTwoComponent,
  FormButtonComponent,
  // FormSelectComponent,
  // FormDatepickerComponent,
  FormInputPillsComponent,
  // FloatingChatComponent,
  FormTextareaComponent,
  // FormInputComponent,
  StackedAvatarsComponent,
  GraphDateComponent,
  GraphSelectComponent,
  SuccessfulMeetingCreationComponent,
  SubDomainDirective,
  // DragDropDirective,
  // FormTimepickerComponent,
  ThreeDotsComponent,
  TableSizeComponent,
  TablePaginationComponent,
  BackdropOneComponent,
  AppTrayOneComponent,
  AppTrayTwoComponent,
  InitialsComponent,
  // FormSelectSearchComponent,
  ShareUrlModalComponent,
  // FileUploadComponent,
  // FilePreviewComponentV2,
  // SafePipe,
  DoubleDigit,
  // TextWidthPipe,
  // TimeAgoPipe,
  // SecondsToTimePipe,
  TablePaginationTwoComponent,
  ToggleButtonComponent,
  AuthCheckComponent,
  FormAmountInputComponent,
  FormShareableLinkComponent,
  FormAmountOnlyInputComponent,
  FormRateInputComponent,
  MatFormPillsComponent,
  MatOulineFormComponent,
  ModalLoadingComponent,

  NavbarComponent,
  SidebarComponent,
  DropdownComponent,

  FormAmountOnlyInputComponent,
  FormRateInputComponent,
  FormStepperButtonComponent,
  StackedAvatarsTwoComponent,
  UserProfileAvatarTwoComponent,
  // DiscardDecimalPipe,
  // PreserveDecimalPipe,
  MultiSelectComponent,
  PopoverOptionsComponent,
  SelectCountryComponent,
  SimpleEditorComponent,
  BarChartComponent,
  DoughnutChartComponent,
  LineChart2Component,
  CircularProgressBarComponent,
  PopoverMultiSwitchesComponent,
  PopoverMultiTeamsComponent,
  PopoverSingleOptionComponent,
  // HyperlinkControlComponent,
  // FilePreviewComponent,
  FormLocationComponent,

  ConfirmationModal,
  MovablePanelComponent,
  NotificationDialogComponent,
  DialogCardComponent,
  TimeFilter,
  // TimeFromNowPipe,
  OnlyNumberDirective,
  AiOnboardingStep1Component,
  AiOnboardingStep2Component,
  AiOnboardingStep3Component,
  ProfileSettingsComponent,
  EmailSettingComponent,
  SchedulerSettingComponent,
  CreateProjectComponent,
  InputMatDropdownComponent,
  InputMatChipsComponent,
  LogoIconsComponent,
  DashboardIconsComponent,
  FormBuilderComponent,
  ProfileSettingModalComponent,
  ProfileBadgesComponent,
  ScoreCardComponent,
  ProfileInfoComponent,
  SpeedBarComponent,
  DashboardCircleProfileComponent,
  UserStatusMenuComponent,
  LeaderBoardComponent,
  SuccessfulDomainVerifficationComponent,
  HorizontalCalendarComponent,
  AssigneeComponent,
  TagsComponent,
  CustomPaginatorComponent,
  PriorityListComponent,
  ExpiredDialogComponent,
  ResetPasswordComponent,
  InitialsPipe,
  // CalendarPickerComponent,
  // ChunkPipe,
  // InCalenderRangePipe,
  // DateRangePickerWrapperComponent,
  // DateTimeRangePickerComponent,
  // TimePickerComponent,
  // TimePickerWrapperComponent
];

@NgModule({
  declarations: exportedClasses,
  imports: [
    DragDropModule,
    CommonModule,
    ReactiveFormsModule,
    SharedDirectiveModule,
    BsDatepickerModule.forRoot(),
    HttpClientModule,
    TimepickerModule,
    PopoverModule,
    FormsModule,
    RouterModule,
    MatDialogModule,
    NgMaterialModule,
    CalendarPickerComponent,
    // PickerModule,
    // SbbTimeInputModule,
    NgxMatTimepickerModule,
    FloatingChatModule,
    AvatarModule,
    TextEditorModule,
    FileModule,
    FormElementsModule,
    MessageDialogModule,
    TourMatMenuModule,
    SearchboxUsersComponent,
    EffectsModule.forFeature([
      AiEffects,
      AuthEffects,
      TodoEffects,
      TodoStatusEffects,
      JobIdEffects,
    ]),
    SharedPipeModule,
    LayoutsModule,
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
    NgxDaterangepickerBootstrapModule.forRoot(),
    TimeFromNowPipe,
    TimeEstimatePipe,
    SharedAvatarModule,
    FirstLetterCapitalizeDirective,
    FirstLetterCapitalizePipe,
    DateRangePickerComponent,
    CalendarPickerSingleComponent,
    PageLoadingComponent,
    CustomStateComponent,
  ],
  exports: [
    ...exportedClasses,
    AvatarModule,
    TextEditorModule,
    FileModule,
    FormElementsModule,
    MessageDialogModule,
    SharedPipeModule,
    SharedDirectiveModule,
    SuccessfulMeetingCreationComponent,
    CalendarPickerComponent,
    TimeFromNowPipe,
    TimeEstimatePipe,
    SharedAvatarModule,
    SearchboxUsersComponent,
    DateRangePickerComponent,
    CalendarPickerSingleComponent,
    PageLoadingComponent,
    CustomStateComponent,
  ],
  providers: [
    ProjectService,
    SprintService,
    ReportService,
    ShareViaSocialMediaService,
    AiOnboardingService,
    DatePipe,
    NgxDaterangepickerLocaleService,
  ],
})
export class SharedModule {}
