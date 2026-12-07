import { Component, Input, SimpleChanges, AfterViewInit } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs/internal/Subscription';
import { SprintModel, SprintReportModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { environment } from 'src/environments/environments';
import * as SprintActions from '@store/sprint.store'
import * as SprintReportActions from '@store/sprint-report.store'
import { Router } from '@angular/router';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';


@Component({
  selector: 'sprint-report-card',
  templateUrl: './sprint-report-card.component.html',
  styleUrls: ['./sprint-report-card.component.scss']
})
export class SprintReportCardComponent {
  @Input() Sprint: SprintReportModel = new SprintReportModel;
  subscriptions: Subscription = new Subscription();
  progress = 40;
  
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  
  constructor( 
      private toastr: ToastrService,
      private store$: Store, 
      private router: Router,
      private actions: Actions ) { }

  avatars: IAvatar[] = [];

  ngAfterViewInit() {
    if (this.Sprint.Id) 
      this.adaptSprint(this.Sprint)
  }

  ngOnChanges(changes: SimpleChanges): void {
    //  console.log('changes', changes)
    let sprint = changes['Sprint'].currentValue;

   this.adaptSprint(sprint)
  }

  adaptSprint(sprint: any) {
    if (sprint && sprint.Members.length) {
      let newMembers = sprint.Members.map((data: any) => ({ image: '', id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));
      this.avatars = [...newMembers]
    }
  }
  
  timeDiff(date: Date) {
    var given = moment(date, "YYYY-MM-DD");
    var current = moment().startOf('day');
  
    //Difference in number of days
    let daysLeft = Math.round(moment.duration(given.diff(current)).asDays());
  
    if (daysLeft == 1) return "1 day left";
    else if (daysLeft == 0) return "Today left"
    else if (daysLeft < 0) return "Overdue"
    return `${daysLeft} days left`;
   }
  
    onDelete(sprintId: string) {
      let choice = confirm("Are you sure you want to delete this Sprint?")
  
      if(choice)
        this.subscriptions.add(
            this.store$.dispatch(SprintActions.removeSprint({ id: sprintId })));

      this.subscriptions.add(
        this.actions.pipe(ofType(SprintActions.removeSprintFailure))
        .subscribe(data => { this.toastr.error('', 'Failed to delete!') }))
    }
  
    onEdit(sprintId: string) {
      if(sprintId)
        this.router.navigate([`/suite/pkg/project/edit-sprint/${sprintId}`])
    }
  
    ngOnDestroy() {
      this.subscriptions.unsubscribe();
    }
    getStatusText(status: string): string {
      if (status === '0') {
        return 'Completed';
      }
      return status || 'No Status';
    }
    getProgressClass(): string {
      if (!this.Sprint || !this.Sprint.PercentageCompleted) {
        return 'amber'; 
      }
    
      const progress = parseFloat(this.Sprint.PercentageCompleted);
    
      if (isNaN(progress)) {
        return 'amber'; 
      }
    
      if (progress < 40) {
        return 'amber';
      } else if (progress < 100) {
        return 'light-blue';
      } else {
        return 'all-green';
      }
    }
    
    getProgressWidth(): string {
      if (!this.Sprint || this.Sprint.PercentageCompleted == null || this.Sprint.PercentageCompleted === '') {
        return '0%';
      }
    
      const progress = parseFloat(this.Sprint.PercentageCompleted);
    
      if (isNaN(progress)) {
        return '0%';
      }
    
      return `${progress}%`;
    }
    getStatusClass(): string {
      if (!this.Sprint || this.Sprint.Status == null) {
        return '';
      }
      switch (this.Sprint.Status) {
        case '0':
          return 'complete';
        case 'Active':
          return 'green';
        case 'In Progress':
          return 'amber';
        case 'Over Due':
          return 'red';
        case 'Completed':
          return 'complete';
        default:
          return '';
      }
    }
  }
  