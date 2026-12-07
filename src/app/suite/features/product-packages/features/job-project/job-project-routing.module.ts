import { TodoDashboardPageComponent } from './pages/todo-dashboard-page/todo-dashboard-page.component';
import { MembersDashboardPageComponent } from './pages/members-dashboard-page/members-dashboard-page.component';
import { AddTodoPageComponent } from './pages/add-todo-page/add-todo-page.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddMembersPageComponent } from './pages/add-members-page/add-members-page.component';
import { AddProjectPageComponent } from './pages/add-project-page/add-project-page.component';
import { AddSprintPageComponent } from './pages/add-sprint-page/add-sprint-page.component';
import { AllProjectsPageComponent } from './pages/all-projects-page/all-projects-page.component';
import { CompanyDashboardPageComponent } from './pages/company-dashboard-page/company-dashboard-page.component';
import { InviteMembersPageComponent } from './pages/invite-members-page/invite-members-page.component';
import { ProjectDashboardPageComponent } from './pages/project-dashboard-page/project-dashboard-page.component';
import { SprintDashboardPageComponent } from './pages/sprint-dashboard-page/sprint-dashboard-page.component';
import { AddTodoTwoPageComponent } from './pages/add-todo-two-page/add-todo-two-page.component';
import { EditProjectPageComponent } from './pages/edit-project-page/edit-project-page.component';
import { EditTodoPageComponent } from './pages/edit-todo-page/edit-todo-page.component';
import { EditSprintPageComponent } from './pages/edit-sprint-page/edit-sprint-page.component';
import { LogjamDashboardPageComponent } from './pages/logjam-dashboard-page/logjam-dashboard-page.component';
import { TimesheetDashboardPageComponent } from './pages/timesheet-dashboard-page/timesheet-dashboard-page.component';
import { TimesheetLogPageComponent } from './pages/timesheet-log-page/timesheet-log-page.component';
import { TodoDashboardTwoPageComponent } from './pages/todo-dashboard-two-page/todo-dashboard-two-page.component';
import { SingleTeamPageComponent } from './pages/single-team-page/single-team-page.component';
import { ReportDashboardPageComponent } from './pages/report-dashboard-page/report-dashboard-page.component';
import { AddTeamPageComponent } from './pages/add-team-page/add-team-page.component';
import { ProjectReportPageComponent } from './pages/project-report-page/project-report-page.component';
import { SprintReportPageComponent } from './pages/sprint-report-page/sprint-report-page.component';
import { AddTimesheetPageComponent } from './pages/add-timesheet-page/add-timesheet-page.component';
import { SettingsPageComponent } from './pages/settings-page/settings-page.component';
import { SetProjectRateComponent } from './pages/set-project-rate/set-project-rate.component';
import { JobprojectDashboardComponent } from './pages/jobproject-dashboard/jobproject-dashboard.component';
import { CreateTodoNewComponent } from './pages/create-todo-new/create-todo-new.component';
import { CreateSprintNewComponent } from './pages/create-sprint-new/create-sprint-new.component';


const routes: Routes = [
  { path: "", redirectTo: "company-dashboard", pathMatch: "full"},
  { path: "company-dashboard", component: CompanyDashboardPageComponent, children: [
      { path: "add-project", component: AddProjectPageComponent },
    ]
  },
  {
    path : "project-dashboard", component:JobprojectDashboardComponent
  },
  { path: "report", children: [
      { path: "all", component: ReportDashboardPageComponent },
      { path: "project/:id", component: ProjectReportPageComponent },
      { path: "sprint/:id", component: SprintReportPageComponent },
      { path: "**", redirectTo: "all", pathMatch: "full"}
    ]
  },
  { path: "edit-project/:projectId", component: EditProjectPageComponent },
  { path: "project-dashboard/:projectId", component: ProjectDashboardPageComponent, children: [
      { path: "add-members", component: AddMembersPageComponent},
      { path: "invite-members", component: InviteMembersPageComponent},
      { path: "set-project-rate", component: SetProjectRateComponent},
    ]
  },
  { path: "all", component: AllProjectsPageComponent},
  { path: "add-sprint/:projectId", component: CreateSprintNewComponent, children: [
      { path: "add-members", component: AddMembersPageComponent},
      { path: "add-teams", component: AddMembersPageComponent},
      { path: "invite-members", component: InviteMembersPageComponent},
    ]
  },
  { path: "edit-sprint/:sprintId", component: EditSprintPageComponent, children: [
      { path: "add-members", component: AddMembersPageComponent},
      { path: "invite-members", component: InviteMembersPageComponent},
    ]
  },
  { path: "todo-dashboard", component: TodoDashboardTwoPageComponent, children: [
      { path: "add", component: AddTodoTwoPageComponent },
    ] 
  },
  {
    path:"create-todo", component: CreateTodoNewComponent
  },
  { path: "logjam", component: LogjamDashboardPageComponent },
  { path: "add-todo/:sprintId", component: AddTodoPageComponent, children: [
      { path: "add-members", component: AddMembersPageComponent},
      { path: "invite-members", component: InviteMembersPageComponent},
    ]
  },
  { path: "edit-todo/:todoId", component: EditTodoPageComponent, children: [
      { path: "add-members", component: AddMembersPageComponent},
      { path: "invite-members", component: InviteMembersPageComponent},
    ]
  },
  { path: "sprint/:sprintId", component: SprintDashboardPageComponent},
  { path: "team", children: [
      { path: "", component: MembersDashboardPageComponent, children: [
        { path: "add", component: AddTeamPageComponent},
      ]},
      { path: "members", component: MembersDashboardPageComponent, children:[
          { path: "invite", component: InviteMembersPageComponent},
        ]
      },
      { path: ":teamId/:teamName", component: SingleTeamPageComponent, children: [
          { path: "invite", component: InviteMembersPageComponent},
        ]
      },
    ]
  },
  { path: 'timesheet', children: [
      { path: "", redirectTo: "dashboard", pathMatch: "full"},
      { path: 'dashboard', component: TimesheetDashboardPageComponent, children: [
        { path: "add/:projectid", component: AddTimesheetPageComponent },
      ]},
      { path: 'log', component: TimesheetLogPageComponent, children: [
        { path: "add/:projectid", component: AddTimesheetPageComponent },
      ]},
      { path: "**", redirectTo: "dashboard", pathMatch: "full"}
    ] 
  },
  { path: 'settings', component: SettingsPageComponent },
  { path: "**", redirectTo: "company-dashboard", pathMatch: "full"}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JobProjectRoutingModule { }
