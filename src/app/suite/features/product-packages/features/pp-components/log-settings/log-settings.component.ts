import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import * as LogActions from '@store/activity-log.store';
import * as TeamActions from '@store/team.store';
import { Location } from '@angular/common';
import { TeamModel, TeamResultModel } from 'src/app/suite/features/shared/models/team/team.model';
import { ActivityLogModel } from 'src/app/suite/features/shared/models/logs/activity-log.model';
@Component({
  selector: 'log-settings',
  templateUrl: './log-settings.component.html',
  styleUrls: ['./log-settings.component.scss']
})
export class LogSettingsComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe: Subject<void> = new Subject();
  showTeamsOpt: boolean = false;
  graphDateRange = '';
  selectedTeamsIds: string[] = []

  activityLogs$: Observable<any>;
  activityLogsPerTeam$: Observable<any>;
  activityLogsError$: Observable<any>;
  activityLogsPerTeamError$: Observable<any>;
  teams: TeamResultModel[] = [];

  logActivities = 'Project'
  logActivityOptions = [
    {id: 1, name: 'All'},
    {id: 1, name: 'Project'},
    {id: 1, name: 'Sprint'},
    {id: 1, name: 'Todo'},
    {id: 1, name: 'Calendar'},
    {id: 1, name: 'TeamSheet'},
    {id: 1, name: 'Trigger'},
    {id: 1, name: 'User'},
    {id: 1, name: 'Admin'},
    {id: 1, name: 'Message'},
    {id: 1, name: 'Call'},
    {id: 1, name: 'Application'},
    {id: 1, name: 'Activity'},
  ]
  eraseActivities = 'After7days'

  constructor(    
    private location: Location, 
    private store$: Store, 
    private router: Router, 
    private toastr: ToastrService,
    private actions$: Actions) {
      this.activityLogsError$ = this.actions$.pipe(ofType(LogActions.activityLogSettingsFailure));
      this.activityLogs$ = this.actions$.pipe(ofType(LogActions.activityLogSettingsSuccess));
      this.activityLogsPerTeam$ = this.actions$.pipe(ofType(LogActions.activityLogSettingsPerTeamSuccess));
      this.activityLogsPerTeamError$ = this.actions$.pipe(ofType(LogActions.activityLogSettingsPerTeamFailure));

      this.fetchTeams();
    }

    postLogSettings(selections: any[]) {

       console.log(selections);
      
      let setting: ActivityLogModel = {
        Id: 1,
        eraseAcitivity: this.eraseActivities,
        logActivity: true,
        logActivitySelections: selections.length ? selections.map(selection => selection.name) : [],
      }

       console.log(setting);
      this.store$.dispatch(LogActions.activityLogSettings({setting}));

      this.activityLogs$.pipe(takeUntil(this.unsubscribe))
      .subscribe(() => this.toastr.success('Updated Settings Successfully', ''));

      this.activityLogsError$.pipe(takeUntil(this.unsubscribe))
      .subscribe((err) => this.toastr.error(err['error'] ? err.error.errors.title : err.status, 'Failed to Update'))     
    }

    fetchTeams() {
      this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10}));

      this.actions$.pipe(ofType(TeamActions.fetchTeamsSuccess))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe(({result}) => {
          if (result.length) {
             console.log(result);
            
            let res = Object.assign([], result)
            this.teams = res.map((team: any) => ({ name: team.Team.Name, id: team.Team.Id})); 
               console.log(this.teams);
              
          }
        });
    }

    postSettingPerTeam() {
       console.log(this.graphDateRange);
       console.log(this.selectedTeamsIds);

      if (this.selectedTeamsIds.length && this.graphDateRange.length > 1) {
        this.selectedTeamsIds = this.selectedTeamsIds.filter(id => id != '-1');

        let setting = {
            TeamIds: this.selectedTeamsIds,
            FromDate: new Date(this.graphDateRange[0]).toISOString(),
            ToDate: new Date(this.graphDateRange[1]).toISOString()
        };

         console.log(setting);

        this.store$.dispatch(LogActions.activityLogSettingsPerTeam({setting}));

        this.activityLogsPerTeam$.pipe(takeUntil(this.unsubscribe))
        .subscribe(() => this.toastr.success('Requested Permission Successfully', ''))     

        this.activityLogsPerTeamError$.pipe(takeUntil(this.unsubscribe))
        .subscribe((err) => this.toastr.error(err['error'] ? err.error.errors.title : err.status, 'Failed to Update'))     
      }
      
    }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
   }
}
