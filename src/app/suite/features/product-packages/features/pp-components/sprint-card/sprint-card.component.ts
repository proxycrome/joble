import { Component, Input, SimpleChanges } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs/internal/Subscription';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { environment } from 'src/environments/environments';
import * as SprintActions from '@store/sprint.store'
import { Router } from '@angular/router';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'sprint-card',
  templateUrl: './sprint-card.component.html',
  styleUrls: ['./sprint-card.component.scss']
})
export class SprintCardComponent {
@Input() Sprint: SprintModel = new SprintModel;
subscriptions: Subscription = new Subscription();
progress = 0  ;

iconBaseUrl: string = environment.assetsIconsBaseUrl;
imageBaseUrl = environment.assetsImagesBaseUrl;
avatars: IAvatar[] = [];

constructor( 
    private toastr: ToastrService,
    private store$: Store, 
    private router: Router,
    private dialog: MatDialog,
    private actions: Actions ) { }

    ngOnChanges(changes: SimpleChanges): void{
      this.avatars = []
      let sprint = changes['Sprint'].currentValue
      if(sprint.SprintMembers.length){
        sprint.SprintMembers.map((el: any) =>{
          this.avatars.push(
            {
              id: el.Id,
              image: el.ProfileUrl,
              name: el.FirstName + ' ' + el.LastName || ''
            }
          )
        })
      }
      this.Sprint = this.deepCopySprint(sprint);
      this.updateStatusIfOverdue();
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



    updateStatusIfOverdue() {
      if (moment(this.Sprint.EndDate).isBefore()) {
        this.Sprint.Status = 'Overdue';
      }
    }

    deepCopySprint(sprint: SprintModel): SprintModel {
      return JSON.parse(JSON.stringify(sprint));
    }


  onDelete(sprintId: string) {
    // let choice = confirm("")
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: 'Are you sure you want to delete this project?', key: 'delete' }
    });
    dialogRef.afterClosed().subscribe(result => {
      if(result == 'delete')
      this.subscriptions.add(
        this.store$.dispatch(SprintActions.removeSprint({ id: sprintId })));
      // if (result['key'] == 'complete') this.completeTodoRequest(this.storageTodo.Id)
      this.subscriptions.add(
        this.actions.pipe(ofType(SprintActions.removeSprintSuccess))
        .subscribe(data => { this.toastr.info('', data.message) }))
    
      this.subscriptions.add(
        this.actions.pipe(ofType(SprintActions.removeSprintFailure))
        .subscribe(data => { this.toastr.error('', 'Failed to delete!') }))
    })
  }

  onEdit(sprintId: string) {
    if(sprintId)
      this.router.navigate([`/suite/pkg/project/edit-sprint/${sprintId}`])
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  isGreenStatus(status: string | number): boolean {
    return status === 'Active' || status === 0 || status === '0';
  }

  getStatusText(status: string | number): string {
    const statusStr = status.toString();
    //console.log(statusStr, 'i am status string')
    if (statusStr === '0') {
        return 'Completed';
    }
    return statusStr || 'No Status';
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
}
