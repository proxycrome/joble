import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  NgModule,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../../shared/shared.module';
import { CompanyDashboardEmptyComponent } from './company-dashboard-empty/company-dashboard-empty.component';
import { CompanyDashboardComponent } from './company-dashboard/company-dashboard.component';
import { DragdropSectionComponent } from './dragdrop-section/dragdrop-section.component';
import { ProjectDashboardEmptyComponent } from './project-dashboard-empty/project-dashboard-empty.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { SprintCardComponent } from './sprint-card/sprint-card.component';
import { SprintSectionsComponent } from './sprint-sections/sprint-sections.component';
import { SubmenuComponent } from './submenu/submenu.component';
import { TodoCardComponent } from './todo-card/todo-card.component';
import { AddProjectTopbarComponent } from './topbar/add-project-topbar/add-project-topbar.component';
import { DashboardTopbarComponent } from './topbar/dashboard-topbar/dashboard-topbar.component';
import { TimeStatCardOneComponent } from './time-stat-card-one/time-stat-card-one.component';
import { TableFiltersComponent } from './table-filters/table-filters.component';
import { TimelogProjectAllComponent } from './timelog-project-all/timelog-project-all.component';
import { TimelogProjectSingleComponent } from './timelog-project-single/timelog-project-single.component';
import { TodoTableFilterComponent } from './todo-table-filter/todo-table-filter.component';
import { TodoCardTwoComponent } from './todo-card-two/todo-card-two.component';
import { TeamsViewComponent } from './teams-view/teams-view.component';
import { ActivitiesFilterComponent } from './activities-filter/activities-filter.component';
import { LogCommentWidgetComponent } from './log-comment-widget/log-comment-widget.component';
import { LogVideoWidgetComponent } from './log-video-widget/log-video-widget.component';
import { LogRecordingWidgetComponent } from './log-recording-widget/log-recording-widget.component';
import { VoiceNoteWidgetComponent } from './voice-note-widget/voice-note-widget.component';
import { LogSettingsComponent } from './log-settings/log-settings.component';
import { LogShareComponent } from './log-share/log-share.component';
import { TeamDoughnutChartComponent } from './team-doughnut-chart/team-doughnut-chart.component';
import { TeamDoughnutChartTwoComponent } from './team-doughnut-chart-two/team-doughnut-chart-two.component';
import { ProjectReportCardComponent } from './project-report-card/project-report-card.component';
import { SprintReportCardComponent } from './sprint-report-card/sprint-report-card.component';
import { ProfileWidgetComponent } from './profile-widget/profile-widget.component';
import { WorkspaceOtpComponent } from './workspace-otp/workspace-otp.component';
import { FormsModule } from '@angular/forms';
import { ChartElementsModule } from '../../../shared/components/chart-elements/chart-elements.module';
import { EffectsModule } from '@ngrx/effects';
import { AuthEffects } from '@effects/auth.effects';
import { AddTeamMembersComponent } from './add-team-members/add-team-members.component';
import { GenericModalContainer } from '../../../shared/modals/generic-modal-container/generic-modal-container.component';
import { GenericComponent } from './topbar/generic/generic.component';
import { AddTriggerPageComponent } from '../job-project/pages/add-trigger-page/add-trigger-page.component';
import { NewTodoComponent } from '../job-project/pages/new-todo/new-todo.component';
import { TodoDetailsPageComponent } from '../job-project/pages/todo-details-page/todo-details-page.component';
import { TodoDetailsComponent } from '../job-calendar/pages/todo-details/todo-details.component';
import { TourMatMenuModule } from 'ngx-ui-tour-md-menu';
import { TourStartComponent } from './tour-start/tour-start.component';
import { ChooseTeamComponent } from './choose-team/choose-team.component';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { DashboardTopbarV2Component } from './topbar/dashboard-topbar-v2/dashboard-topbar-v2.component';
import { CompanyDashboardEmptyNewComponent } from './company-dashboard-empty-new/company-dashboard-empty-new.component';
import { AiOnboardingComponent } from './ai-onboarding/ai-onboarding.component';
import { RightSidebarComponent } from './right-sidebar/right-sidebar.component';
import { MatGridListModule } from '@angular/material/grid-list';
import { FloatingChatModule } from '../../../shared/components/chat/floating-chat.module';
import { SidebarV2Component } from './sidebar-v2/sidebar-v2.component';
import { SharedDirectiveModule } from '../../../shared/directives/shared-directive.module';
import { RightSidebarCalendarModule } from '../../../shared/components/right-sidebar/calendar/right-sidebar-calendar.module';
import { TodoEffects } from '@effects/todo.effects';
import { TodoStatusEffects } from '@effects/todo-status.effects';
import { UnreadMessageCountBadgeComponent } from '../../../shared/components/unread-message-count-badge/unread-message-count-badge.component';
import { ProductivityDashboardComponent } from './productivity-dashboard/productivity-dashboard.component';
import { PersonalityTestComponent } from './personality-test/personality-test.component';
import { CallMinimisedComponent } from '../../../shared/components/call/call-minimised/call-minimised.component';
import { TimelogAllProjectComponent } from './timelog-all-project/timelog-all-project.component';
import { WebVersionComponent } from '../../../shared/components/web-version/web-version.component';
import { AiAgentSidebarComponent } from '../../../shared/components/right-sidebar/ai-agent-sidebar/ai-agent-sidebar.component';
import { AiAgentSidebarModule } from '../../../shared/components/right-sidebar/ai-agent-sidebar/ai-agent-sidebar.module';
import { AiSidebarMenuComponent } from '../../../shared/components/ai-sidebar-menu/ai-sidebar-menu.component';
import { AiCallModule } from '../../../shared/components/right-sidebar/ai-agent-sidebar/components/ai-call/ai-call.module';

const exportedClasses = [
  SidebarComponent,
  SubmenuComponent,
  DashboardTopbarComponent,
  AddProjectTopbarComponent,
  CompanyDashboardEmptyComponent,
  CompanyDashboardComponent,
  ProjectDashboardEmptyComponent,
  SprintCardComponent,
  SprintSectionsComponent,
  DragdropSectionComponent,
  TodoCardComponent,
  TimeStatCardOneComponent,
  TableFiltersComponent,
  TimelogProjectAllComponent,
  TimelogProjectSingleComponent,
  TodoTableFilterComponent,
  TodoCardTwoComponent,
  TeamsViewComponent,
  ActivitiesFilterComponent,
  LogCommentWidgetComponent,
  LogVideoWidgetComponent,
  LogRecordingWidgetComponent,
  VoiceNoteWidgetComponent,
  LogSettingsComponent,
  LogShareComponent,
  TeamDoughnutChartComponent,
  TeamDoughnutChartTwoComponent,
  ProjectReportCardComponent,
  SprintReportCardComponent,
  ProfileWidgetComponent,
  WorkspaceOtpComponent,
  AddTeamMembersComponent,
  GenericModalContainer,
  GenericComponent,
  AddTriggerPageComponent,
  NewTodoComponent,
  TodoDetailsPageComponent,
  TodoDetailsComponent,
  TourStartComponent,
  ChooseTeamComponent,
  DashboardTopbarV2Component,
  CompanyDashboardEmptyNewComponent,
  AiOnboardingComponent,
  RightSidebarComponent,
  SidebarV2Component,
  ProductivityDashboardComponent,
  PersonalityTestComponent,
  TimelogAllProjectComponent,
];

@NgModule({
  declarations: exportedClasses,
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,
    SharedDirectiveModule,
    NgMaterialModule,
    DragDropModule,
    NgMaterialModule,
    FormsModule,
    ChartElementsModule,
    TimepickerModule,
    TourMatMenuModule,
    MatGridListModule,
    EffectsModule.forFeature([AuthEffects, TodoEffects, TodoStatusEffects]),
    FloatingChatModule,
    RightSidebarCalendarModule,
    UnreadMessageCountBadgeComponent,
    CallMinimisedComponent,
    WebVersionComponent,
    AiAgentSidebarModule,
    AiSidebarMenuComponent,
    AiCallModule,
  ],
  exports: exportedClasses,
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class PpComponentsModule {}
