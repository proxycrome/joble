import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TeamResultModel } from 'src/app/suite/features/shared/models/team/team.model';
import { environment } from 'src/environments/environments';

import * as projectActions from '@store/project.store';
import * as timesheetActions from '@store/timesheet.store';
import * as TeamMemberActions from '@store/team-member.store';
import * as TeamActions from '@store/team.store/team.actions';
import * as UserActions from '@store/user.store';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { AddTimesheetPageComponent } from '../add-timesheet-page/add-timesheet-page.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';

@Component({
  selector: 'app-timesheet-dashboard-page',
  templateUrl: './timesheet-dashboard-page.component.html',
  styleUrls: ['./timesheet-dashboard-page.component.scss']
})
export class TimesheetDashboardPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  private unsubscribe: Subject<void> = new Subject();

  ProjectStatus: any[] = [];
  TeamIds: any[] = [];
  TeamMemberIds: any[] = [];
  ProjectIds: any[] = [];

  teams: TeamResultModel[] = [];
  teamMembers: any[] = [];
  projects: any[] = [];
  startDate: any = null;
  endDate: any = null;
  barChartStartDate: any = null;
  barChartEndDate: any = null;

  dashboardData: any = {};

  constructor(private location: Location,
    private actions$: Actions,
    private store$: Store,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.getAllSprints();
    this.getTeamMembers();
    this.getTeams();
    this.loadTimeSheetDashboardData();
    this.getTopRecentActivities()
  }

  selectedMembers(members: any) {

  }

  goBack() {
    this.location.back();
  }

  selectedTeams(selection: string[]) {
     console.log(selection)
    this.TeamIds = selection.filter(id => id != '-1');

    this.loadTimeSheetDashboardData()
  }

  selectedTeamMembers(selection: string[]) {
     console.log(selection)
    this.TeamMemberIds = selection.filter(id => id != '-1');
    this.loadTimeSheetDashboardData()
  }

  selectedProjects(selection: string[]) {
     console.log(selection)
    this.ProjectIds = selection.filter(id => id != '-1');
    this.loadTimeSheetDashboardData()
  }

  updateDateRange(evt: any) {
    if (Number(evt.length) > 1) {
      this.startDate = new Date(evt[0]).toISOString();
      this.endDate = new Date(evt[1]).toISOString();

      this.loadTimeSheetDashboardData()
    }
  }

  updateDateRange_BarChart(evt: any) {
    if (Number(evt.length) > 1) {
      this.barChartStartDate = new Date(evt[0]).toISOString();
      this.barChartEndDate = new Date(evt[1]).toISOString();

      this.loadTimeSheetDashboardData()
    }
  }

  loadTimeSheetDashboardData() {
    let filters = {
      StartDate: this.startDate,
      EndDate: this.endDate,
      BarChartStartDtae: this.barChartStartDate,
      BarChartEndDate: this.barChartEndDate,
      ProjectStatus: [
        "Active"
      ],
      TeamIds: this.TeamIds,
      TeamMemberIds: this.TeamMemberIds,
      ProjectIds: this.ProjectIds
    }
    this.store$.dispatch(timesheetActions.fetchTimeSheetDashboardData({ filters }))

    this.actions$.pipe(ofType(timesheetActions.fetchTimeSheetDashboardDataSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ result }) => {
        console.log(result)
        if (result['Data'])
          this.dashboardData = result['Data']
      })
  }

  numberOfActivities = 6;
  topRecentActivities: any[] = [];
  getTopRecentActivities() {
    this.store$.dispatch(timesheetActions.topRecentActivities({ numberOfActivities: this.numberOfActivities }))

    this.actions$.pipe(ofType(timesheetActions.topRecentActivitiesSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ result }) => {
        console.log('Top A', result)
        if (result['Data']) this.topRecentActivities = result['Data']
      })
  }
  getAllSprints() {
    this.store$.dispatch(projectActions.fetchProjects({ page: { pageNumber: 1, pageSize: 100 } }))

    this.store$.select(projectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(projects => {
        let new_projects = projects.filter(project => project != undefined)

        let res = Object.assign([], new_projects)
        this.projects = res.map((proj: any) => ({ name: proj.Name, id: proj.Id }));
        this.ProjectIds = this.projects.map((a: any) => a.id)
      })
  }

  getTeams() {
    this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10}))

    this.actions$.pipe(ofType(TeamActions.fetchTeamsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ result }) => {
        if (result.length) {
          let res = Object.assign([], result)
          this.teams = res.map((team: any) => ({ name: team.Team.Name, id: team.Team.Id }));
        }
      })
  }

  getTeamMembers() {
    this.store$.select(TeamMemberActions.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((result) => {
        if (result.length) {
          let res = Object.assign([], result)
          this.teamMembers = res.map((teamMember: any) => ({ name: `${teamMember.FirstName} ${teamMember.LastName}`, id: teamMember.Id }));
        }
      })
  }

  openTimesheet() {
    // this.router.navigateByUrl('/suite/pkg/project/timesheet/dashboard/add/' + this.projects[0].id)
    let dialogConfig = new MatDialogConfig()
    // dialogConfig.width = '30vw'
    dialogConfig.maxHeight = '90vh'
    // dialogConfig.data = { project: this.project }
    this.dialog.open(AddTimesheetPageComponent, dialogConfig)
      .afterClosed().subscribe(res => {
        console.log(res);
      })
  }
}
