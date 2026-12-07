import { Component, EventEmitter, Output } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { environment } from 'src/environments/environments';
import * as TeamActions from '@store/team.store/team.actions';
import * as UserActions from '@store/user.store';
import * as TeamMemberActions from '@store/team-member.store';
import * as SprintActions from '@store/sprint.store';
import { Subject, takeUntil } from 'rxjs';
import { TeamResultModel } from 'src/app/suite/features/shared/models/team/team.model';

@Component({
  selector: 'table-filters',
  templateUrl: './table-filters.component.html',
  styleUrls: ['./table-filters.component.scss']
})
export class TableFiltersComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  @Output() teamsSelection = new EventEmitter();
  @Output() teamMembersSelection = new EventEmitter();
  @Output() sprintsSelection = new EventEmitter();
  @Output() isBillableSelection = new EventEmitter();

  startingDate: any = null;

  teams: TeamResultModel[] = [];
  teamMembers: any[] = [];
  sprints: any[] = [];
  selectedTeamMember: any;

  constructor(private store$: Store, private actions$: Actions) {
    this.getTeams();
    this.getTeamMembers();
    this.getAllSprints()
  }

  showDate() {
     console.log(this.startingDate);
  }

  getAllSprints() {
    this.store$.dispatch(SprintActions.fetchSprints({ page: { pageNumber: 1, pageSize: 20 } }))
    this.actions$.pipe(ofType(SprintActions.fetchSprintsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ result }) => {
        if (result.items.length) {
          let res = Object.assign([], result)
          this.sprints = res.items.map((sprint: any) => ({ name: sprint.Name, id: sprint.Id }));
          console.log(this.teams);

        }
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
          this.teamMembers = res.map((teamMember: any) => (
            { 
              name: `${teamMember.FirstName} ${teamMember.LastName}`, 
              id: teamMember.Id, 
              img: teamMember.ProfilePictureUrl, 
              avatarText: `${teamMember.FirstName.slice(0, 1)}${teamMember.LastName.slice(0, 1)}`}
          ));
          console.log(this.teamMembers);

        }
      })
  }

  selectedTeams(ids: string[]) {
    console.log(ids);

    this.teamsSelection.emit(ids)
  }

  filterStatus(ids: string[]) {
    console.log(ids);
  }

  selectedTeamMembers() {
    let member = this.teamMembers.find(id => id.id == this.selectedTeamMember)
    if(member) this.teamMembersSelection.emit([member])
      else this.teamMembersSelection.emit([])
  }

  selectedSprints(ids: []) {
     console.log(ids);
    this.sprintsSelection.emit(ids)
  }

  selectedBillableOption(opt: boolean) {
     console.log(opt);
    this.isBillableSelection.emit(opt)
  }

  ngOnDestroy() {
    this.unsubscribe.next()
    this.unsubscribe.complete()
  }
}
