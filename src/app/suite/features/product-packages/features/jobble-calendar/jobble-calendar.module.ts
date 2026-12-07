import { ClipboardModule } from '@angular/cdk/clipboard';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { CalendarModule, DateAdapter, MOMENT } from 'angular-calendar';
import { SchedulerModule } from 'angular-calendar-scheduler';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import * as moment from 'moment';
import { SharedModule } from '../../../shared/shared.module';
import { JobbleCalendarRoutingModule } from './jobble-calendar-routing.module';

import { ScheduleEffects } from '@effects/schedule.effects';
import { TodoEffects } from '@effects/todo.effects';
import { EffectsModule } from '@ngrx/effects';

import { JobbleCalendarComponent } from './jobble-calendar.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { PpComponentsModule } from '../pp-components/pp-components.module';
import { DurationPipe } from './pipes/duration.pipe';
import {
  FormgroupFromFormarrayPipe,
  TimesFormArray,
} from './pipes/formgroup-from-formarray.pipe';
import { GetFormErrorPipe } from './pipes/get-form-error.pipe';
import { JobCalendarLayoutTopbarComponent } from '../job-calendar/layouts/job-calendar-layout/job-calendar-layout-topbar/job-calendar-layout-topbar.component';
import { TopBarComponent } from './components/top-bar/top-bar.component';
import { HorizontalCalendarComponent } from './components/horizontal-calendar/horizontal-calendar.component';
import { CalendarDashboardComponent } from './pages/calendar-dashboard/calendar-dashboard.component';
import { CreateMeetingModule } from './modals/create-meeting/create-meeting.module';
import { UserMeetingComponent } from './pages/calendar-dashboard/children/user-meeting/user-meeting.component';
import { AiChatBotComponent } from './pages/calendar-dashboard/children/ai-chat-bot/ai-chat-bot.component';
import { AiChatHeaderComponent } from './pages/calendar-dashboard/children/ai-chat-bot/ai-chat-header/ai-chat-header.component';
import { AiChatNotificationComponent } from './pages/calendar-dashboard/children/ai-chat-bot/ai-chat-notification/ai-chat-notification.component';
import { AiChatInputComponent } from './pages/calendar-dashboard/children/ai-chat-bot/ai-chat-input/ai-chat-input.component';
import { AiChatMessagesComponent } from './pages/calendar-dashboard/children/ai-chat-bot/ai-chat-messages/ai-chat-messages.component';
import { AiVoiceChatComponent } from './pages/calendar-dashboard/children/ai-chat-bot/ai-voice-chat/ai-voice-chat.component';
import { JobbleCalendarPageComponent } from './pages/jobble-calendar-page/jobble-calendar-page.component';
import {
  CalendarViewComponent,
  CalendarViewCustomCellTemplateDirective,
  CalendarViewCustomViewTemplateDirective,
} from './pages/jobble-calendar-page/children/calendar-view/calendar-view.component';
import { CalendarViewSelectionComponent } from './components/calendar-view-selection/calendar-view-selection.component';
import { AddCalendarMeetingComponent } from './modals/add-calendar-meeting/add-calendar-meeting.component';
import { ShareMeetingComponent } from './modals/share-meeting/share-meeting.component';
import { MeetingDetailsComponent } from './modals/meeting-details/meeting-details.component';
import { ConfirmationModalComponent } from './modals/confirmation-modal/confirmation-modal.component';
import { EditMeetingComponent } from './modals/edit-meeting/edit-meeting.component';
import { CancelMeetingComponent } from './modals/cancel-meeting/cancel-meeting.component';
import { TeamCalendarComponent } from '../job-calendar/pages/team-calendar/team-calendar.component';
import { EditScheduleSettingsComponent } from '../job-calendar/components/edit-schedule-settings/edit-schedule-settings.component';
import { ExternalMeetingCardComponent } from '../job-calendar/components/external-meeting-card/external-meeting-card.component';
import { ScheduleSettingsComponent } from '../job-calendar/components/schedule-settings/schedule-settings.component';
import { CreateGroupMeetingComponent } from '../job-calendar/pages/create-group-meeting/create-group-meeting.component';
import { CreateOneOnOneMeetingComponent } from '../job-calendar/pages/create-one-on-one-meeting/create-one-on-one-meeting.component';
import { CreateRoundRobinMeetingComponent } from '../job-calendar/pages/create-round-robin-meeting/create-round-robin-meeting.component';
import { ExternalCalendarComponent } from '../job-calendar/pages/external-calendar/external-calendar.component';
import { ExternalMeetingDashboardPageComponent } from '../job-calendar/pages/external-meeting-dashboard-page/external-meeting-dashboard-page.component';
import { ExternalMeetingListPageComponent } from '../job-calendar/pages/external-meeting-list-page/external-meeting-list-page.component';
import { TeamMateSchedulePageComponent } from '../job-calendar/pages/team-mate-schedule-page/team-mate-schedule-page.component';
import { AddCalendarMeetingModule } from './modals/add-calendar-meeting/add-calendar-meeting.module';
import { MeetingDetailsModule } from './modals/meeting-details/meeting-details.module';
import { ShareMeetingModule } from './modals/share-meeting/share-meeting.module';
import { TriggerDetailsComponent } from './modals/trigger-details/trigger-details.component';
import { TriggerCalendarComponent } from './pages/calendar-dashboard/children/trigger-calendar/trigger-calendar.component';
import { TeamSubscriptionComponent } from './modals/team-subscription/team-subscription.component';
import { TriggerEffects } from '@effects/trigger.effects';
import { MeetingReportComponent } from './pages/meeting-report/meeting-report.component';
import { SummaryComponent } from './pages/meeting-report/children/summary/summary.component';
import { AnalyticsComponent } from './pages/meeting-report/children/analytics/analytics.component';
import { AiActionCardsComponent } from './components/ai-action-cards/ai-action-cards.component';
import { AiNoteCardsComponent } from './components/ai-note-cards/ai-note-cards.component';
import { CustomFrequencyComponent } from './modals/custom-frequency/custom-frequency.component';
import { SkillMatchCardComponent } from './components/skill-match-card/skill-match-card.component';
import { PerformanceCardComponent } from './components/performance-card/performance-card.component';
import { SharedChatModule } from '../../../shared/components/chat/shared-chat.module';
import { NewMeetingComponent } from './pages/new-meeting/new-meeting.component';
import { AddTeamMemberComponent } from './modals/add-team-member/add-team-member.component';
import { TimeConverterPipe } from './pipes/time-converter.pipe';
import { MeetingAgendaPageComponent } from '../meeting-agenda/meeting-agenda-page/meeting-agenda-page.component';
import { AgendaPageComponent } from '../meeting-agenda/modals/agenda-page/agenda-page.component';
import { GenerateAgendaComponent } from '../meeting-agenda/modals/generate-agenda/generate-agenda.component';
import { GeneratePreAgendaComponent } from '../meeting-agenda/modals/generate-pre-agenda/generate-pre-agenda.component';
import { AgendaModalComponent } from '../meeting-agenda/modals/agenda-modal/agenda-modal.component';
import { MeetingModalComponent } from './modals/meeting-modal/meeting-modal.component';
import { HistoryComponent } from './pages/calendar-dashboard/children/ai-chat-bot/history/history.component';
import { ClickOutsideDirective } from '../../../shared/directives/click-outside.directive';
import { FormAddressAutocompleteComponent } from '../../../shared/components/form-elements/form-address-autocomplete/form-address-autocomplete.component';
import { AttachmentCardComponent } from './components/attachment-card/attachment-card.component';
import { MeetingCardComponent } from './components/meeting-card/meeting-card.component';
import { MeetingEffects } from '@effects/meeting.effect';
import { TeamMemberSubscriptionComponent } from './modals/team-subscription/components/team-member-subscription/team-member-subscription.component';
import { AvatarModule } from '../../../shared/components/avatar/avatar.module';
import { TeamMemberAvatarStackComponent } from '../../../shared/components/avatar/team-member-avatar-stack/team-member-avatar-stack.component';
import { TeamMemberCardComponent } from './modals/add-team-member/team-member-card/team-member-card.component';
import { AiSophiaAvatarComponent } from '../../../shared/components/avatar/ai-jane-avatar/ai-sophia-avatar.component';
import { FilePreviewCardComponent } from '../../../shared/components/file/components/file-preview-card/file-preview-card.component';
import { ProposalActionsComponent } from './components/proposal-actions/proposal-actions.component';
import { MeetingNoteCardComponent } from './pages/meeting-report/components/meeting-note-card/meeting-note-card.component';
import { AnalyticCardComponent } from './pages/meeting-report/components/analytic-card/analytic-card.component';
import { ParticipantCardComponent } from './pages/meeting-report/components/participant-card/participant-card.component';
import { PerformanceChartComponent } from './pages/meeting-report/components/performance-chart/performance-chart.component';
import { ScheduleTimesheetComponent } from '../job-calendar/components/schedule-timesheet/schedule-timesheet.component';

@NgModule({
  declarations: [
    JobbleCalendarComponent,
    FormgroupFromFormarrayPipe,
    TimesFormArray,
    DurationPipe,
    GetFormErrorPipe,
    JobCalendarLayoutTopbarComponent,
    TopBarComponent,
    // HorizontalCalendarComponent,
    CalendarDashboardComponent,
    // CreateMeetingComponent,
    UserMeetingComponent,
    AiChatBotComponent,
    AiChatHeaderComponent,
    AiChatNotificationComponent,
    AiChatInputComponent,
    AiChatMessagesComponent,
    AiVoiceChatComponent,
    JobbleCalendarPageComponent,
    CalendarViewComponent,
    CalendarViewCustomCellTemplateDirective,
    CalendarViewCustomViewTemplateDirective,
    CalendarViewSelectionComponent,
    // AddCalendarMeetingComponent,
    // ShareMeetingComponent,
    // MeetingDetailsComponent,
    ConfirmationModalComponent,
    EditMeetingComponent,
    CancelMeetingComponent,
    TeamCalendarComponent,
    TeamMateSchedulePageComponent,
    ExternalMeetingDashboardPageComponent,
    ExternalMeetingCardComponent,
    ExternalMeetingListPageComponent,
    CreateOneOnOneMeetingComponent,
    CreateGroupMeetingComponent,
    CreateRoundRobinMeetingComponent,
    ScheduleSettingsComponent,
    EditScheduleSettingsComponent,
    ExternalCalendarComponent,
    TriggerDetailsComponent,
    TriggerCalendarComponent,
    TeamSubscriptionComponent,
    MeetingReportComponent,
    SummaryComponent,
    AnalyticsComponent,
    AiActionCardsComponent,
    AiNoteCardsComponent,
    CustomFrequencyComponent,
    SkillMatchCardComponent,
    PerformanceCardComponent,
    NewMeetingComponent,
    AddTeamMemberComponent,
    TimeConverterPipe,
    MeetingAgendaPageComponent,
    GenerateAgendaComponent,
    AgendaPageComponent,
    GeneratePreAgendaComponent,
    AgendaModalComponent,
    MeetingModalComponent,
    HistoryComponent,
  ],
  imports: [
    CommonModule,
    JobbleCalendarRoutingModule,
    PpComponentsModule,
    SharedModule,
    SharedChatModule,
    FormsModule,
    ReactiveFormsModule,
    NgOptimizedImage,
    ClipboardModule,
    NgMaterialModule,
    EffectsModule.forFeature([
      ScheduleEffects,
      TodoEffects,
      TriggerEffects,
      MeetingEffects,
    ]),
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
    SchedulerModule.forRoot({
      locale: 'en',
      headerDateFormat: 'daysRange',
      logEnabled: true,
    }),
    CreateMeetingModule,
    AddCalendarMeetingModule,
    MeetingDetailsModule,
    ShareMeetingModule,
    ClickOutsideDirective,
    FormAddressAutocompleteComponent,
    AttachmentCardComponent,
    MeetingCardComponent,
    TeamMemberSubscriptionComponent,
    ClickOutsideDirective,
    AvatarModule,
    TeamMemberAvatarStackComponent,
    TeamMemberCardComponent,
    AiSophiaAvatarComponent,
    FilePreviewCardComponent,
    ProposalActionsComponent,
    MeetingNoteCardComponent,
    AnalyticCardComponent,
    ParticipantCardComponent,
    PerformanceChartComponent,
    ScheduleTimesheetComponent,
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    { provide: LOCALE_ID, useValue: 'en-GB' },
    { provide: MOMENT, useValue: moment },
  ],
})
export class JobbleCalendarModule {}
