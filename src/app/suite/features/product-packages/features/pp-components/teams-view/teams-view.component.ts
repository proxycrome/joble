import { Component, Input, SimpleChanges } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import * as moment from 'moment';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { companyUserInviteStatus } from 'src/app/suite/features/shared/models/team/team-member.model';
import { TeamModel, TeamResultModel } from 'src/app/suite/features/shared/models/team/team.model';
import { TeamMemberService } from 'src/app/suite/features/shared/services/team-member.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'teams-view',
  templateUrl: './teams-view.component.html',
  styleUrls: ['./teams-view.component.scss']
})
export class TeamsViewComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  @Input() teams: TeamResultModel[] = [];
  @Input() teamsTransform: any[] = [];

  bg_colors = ['#F2DAF7', '#D5D4E3', '#F6D9D6', '#FCDCB5', '#AFD9C1'];
  chartColors = ['purple', 'rebeccapurple', 'mediumvioletred', 'orangered', 
  'forestgreen', 'darkslategrey', 'dodgerblue', 'blueviolet'];
  
  avatars2: any = [];

  // avatars2: IAvatar[] = [
  //   {image: '', id: '1', name: 'David Odoh'},
  //   {image: '', id: '2', name: 'David Odoh'},
  // ];

  avatars: IAvatar[] = [];
  public data: any[] = [];
  tenantId: any;
  status: companyUserInviteStatus = companyUserInviteStatus.Pending
  
  constructor(private team$: TeamMemberService, private store$: Store) {
    this.store$.select(selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((comp: any) => { 
       console.log(comp); 
      this.tenantId = comp.tenant.Id;
    });

    this.team$.$invited.subscribe({
      next: res =>{
        this.team$.getInvitedMembers(this.tenantId, this.status)
        .pipe(takeUntil(this.unsubscribe))
        .subscribe(users => this.avatars2 = users.Data.Items)
      }
    })
  }

  ngOnInit(): void {
    // let query: QueryParamsModel = {
    //   pageNumber: 1,
    //   pageSize: 10,
    // }
  }

  ngOnChanges(changes: SimpleChanges): void {
     console.log('changes', changes)
    let teams = changes['teams'].currentValue;

    if (teams && teams.length) {
      teams.forEach((team: TeamResultModel) => {
        let newMembers = team.Members.map((data: any) => ({ image: '', id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));
        this.teamsTransform.push({...team, Members: newMembers});
      });

      teams.forEach((team: TeamResultModel) => {
        let newMembers = team.Members.map((data: any) => ({ id: data.Id, x: data?.FirstName + ' ' + data?.LastName }));
        this.data.push({...team, Members: newMembers});
      });

      this.data = teams.map((team: any) => ({ id: team.Id, x: team.Team.Name, y: team.Members.length }));
    }
  }


  currentDataPoint: any = null;

  onDataPointHovered(data: any) {
    this.currentDataPoint = data;
  }

  generateData() {
    
  }
}
