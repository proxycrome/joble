import { MembersGridviewComponent } from './../pp-components/members-gridview/members-gridview.component';
import { MembersListviewComponent } from './../pp-components/members-listview/members-listview.component';
import { TodoEffects } from './../../../../../store-core/effects/todo.effects';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobProjectRoutingModule } from './job-project-routing.module';
import { JobProjectComponent } from './job-project.component';
import { CompanyDashboardPageComponent } from './pages/company-dashboard-page/company-dashboard-page.component';
import { ProjectDashboardPageComponent } from './pages/project-dashboard-page/project-dashboard-page.component';
import { PpComponentsModule } from '../pp-components/pp-components.module';
import { SharedModule } from '../../../shared/shared.module';
import { AddMembersPageComponent } from './pages/add-members-page/add-members-page.component';
import { InviteMembersPageComponent } from './pages/invite-members-page/invite-members-page.component';
import { ProjectEffects } from '@effects/project.effects';
import { EffectsModule } from '@ngrx/effects';
import { UserEffects } from '@effects/user.effects';
import { AddSprintPageComponent } from './pages/add-sprint-page/add-sprint-page.component';
import { SprintDashboardPageComponent } from './pages/sprint-dashboard-page/sprint-dashboard-page.component';
import { AddProjectPageComponent } from './pages/add-project-page/add-project-page.component';
import { AllProjectsPageComponent } from './pages/all-projects-page/all-projects-page.component';
import { SprintEffects } from '@effects/sprint.effects';
import { AddTodoPageComponent } from './pages/add-todo-page/add-todo-page.component';
import { MembersDashboardPageComponent } from './pages/members-dashboard-page/members-dashboard-page.component';
import { TodoDashboardPageComponent } from './pages/todo-dashboard-page/todo-dashboard-page.component';
import { EditSprintPageComponent } from './pages/edit-sprint-page/edit-sprint-page.component';
import { EditProjectPageComponent } from './pages/edit-project-page/edit-project-page.component';
import { EditTodoPageComponent } from './pages/edit-todo-page/edit-todo-page.component';
import { AddTodoTwoPageComponent } from './pages/add-todo-two-page/add-todo-two-page.component';
import { LogjamDashboardPageComponent } from './pages/logjam-dashboard-page/logjam-dashboard-page.component';
import { TimesheetLogPageComponent } from './pages/timesheet-log-page/timesheet-log-page.component';
import { TimesheetDashboardPageComponent } from './pages/timesheet-dashboard-page/timesheet-dashboard-page.component';
import { TodoStatusEffects } from '@effects/todo-status.effects';
import { TodoDashboardTwoPageComponent } from './pages/todo-dashboard-two-page/todo-dashboard-two-page.component';
import { TimeSheetEffects } from '@effects/timesheet.effects';
import { SingleTeamPageComponent } from './pages/single-team-page/single-team-page.component';
import { ReportDashboardPageComponent } from './pages/report-dashboard-page/report-dashboard-page.component';
import { AddTriggerPageComponent } from './pages/add-trigger-page/add-trigger-page.component';
import { TeamEffects } from '@effects/team.effects';
import { AddTeamPageComponent } from './pages/add-team-page/add-team-page.component';
import { TeamMemberEffects } from '@effects/team-member.effects';
import { ProjectReportEffects } from '@effects/project-report.effects';
import { SprintReportEffects } from '@effects/sprint-report.effects';
import { ProjectReportPageComponent } from './pages/project-report-page/project-report-page.component';
import { SprintReportPageComponent } from './pages/sprint-report-page/sprint-report-page.component';
import { AddTimesheetPageComponent } from './pages/add-timesheet-page/add-timesheet-page.component';
import { ChartElementsModule } from '../../../shared/components/chart-elements/chart-elements.module';
import { TriggerEffects } from '@effects/trigger.effects';
import { SettingsPageComponent } from './pages/settings-page/settings-page.component';
import { TodoDetailsPageComponent } from './pages/todo-details-page/todo-details-page.component';
import { NotificationEffects } from '@effects/notification.effects';
import { SetProjectRateComponent } from './pages/set-project-rate/set-project-rate.component';
import { TodoDetailsComponent } from '../job-calendar/pages/todo-details/todo-details.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReassignTodoComponent } from './pages/reassign-todo/reassign-todo.component';
import { AddMemberTeamComponent } from './pages/add-member-team/add-member-team.component';

import { TourMatMenuModule } from 'ngx-ui-tour-md-menu';
import { AiEffects } from '@effects/ai-avatar.effects';
import { JobprojectDashboardComponent } from './pages/jobproject-dashboard/jobproject-dashboard.component';
import { CreateTodoNewComponent } from './pages/create-todo-new/create-todo-new.component';
import { EditTodoNewComponent } from './pages/edit-todo-new/edit-todo-new.component';
import { CreateSprintNewComponent } from './pages/create-sprint-new/create-sprint-new.component';
import { CsvComponentComponent } from './pages/csv-component/csv-component.component';
import { MatIconModule } from '@angular/material/icon'
import { MatRippleModule } from '@angular/material/core';
import { DatetimeInputComponent } from '../../../shared/components/calendar/datetime-input/datetime-input.component';
import { JobIdModule } from 'src/app/job-id/job-id.module';
import { SettingsSidebarComponent } from './settings-sidebar/settings-sidebar.component';

@NgModule({
  declarations: [
    JobProjectComponent,
    CompanyDashboardPageComponent,
    ProjectDashboardPageComponent,
    AddMembersPageComponent,
    InviteMembersPageComponent,
    AddSprintPageComponent,
    SprintDashboardPageComponent,
    AddProjectPageComponent,
    AllProjectsPageComponent,
    AddTodoPageComponent,
    MembersDashboardPageComponent,
    MembersListviewComponent,
    MembersGridviewComponent,
    TodoDashboardPageComponent,
    EditSprintPageComponent,
    EditProjectPageComponent,
    EditTodoPageComponent,
    AddTodoTwoPageComponent,
    LogjamDashboardPageComponent,
    TimesheetLogPageComponent,
    TimesheetDashboardPageComponent,
    TodoDashboardTwoPageComponent,
    SingleTeamPageComponent,
    ReportDashboardPageComponent,
    AddTeamPageComponent,
    ProjectReportPageComponent,
    SprintReportPageComponent,
    AddTimesheetPageComponent,
    SettingsPageComponent,
    SetProjectRateComponent,
    ReassignTodoComponent,
    AddMemberTeamComponent,
    JobprojectDashboardComponent,
    CreateTodoNewComponent,
    EditTodoNewComponent,
    CreateSprintNewComponent,
    CsvComponentComponent,
    SettingsSidebarComponent,
  ],
  imports: [
    CommonModule,
    JobProjectRoutingModule,
    PpComponentsModule,
    FormsModule,
    SharedModule,
    NgMaterialModule,
    ChartElementsModule,
    TourMatMenuModule,
    JobIdModule,
    EffectsModule.forFeature([
      ProjectEffects,
      UserEffects,
      SprintEffects,
      TodoEffects,
      TodoStatusEffects,
      TimeSheetEffects,
      TeamEffects,
      TeamMemberEffects,
      ProjectReportEffects,
      SprintReportEffects,
      TriggerEffects,
      NotificationEffects,
      AiEffects,
    ]),
    MatIconModule,
    MatRippleModule
  ],
  exports: [],
})
export class JobProjectModule {}
