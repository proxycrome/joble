import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { environment } from 'src/environments/environments';
import * as TeamMemberActions from '@store/team-member.store';
import * as UserActions from '@store/user.store';
import { Subject, takeUntil } from 'rxjs';
@Component({
  selector: 'activities-filter',
  templateUrl: './activities-filter.component.html',
  styleUrls: ['./activities-filter.component.scss']
})
export class ActivitiesFilterComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe: Subject<void> = new Subject();
  @Input() userId = '';
  @Input() selectedFilterOptions: string[] = [];

  @Output() validDateRange = new EventEmitter();
  @Output() activityType = new EventEmitter();
  @Output() memberIds = new EventEmitter();

  startingDate: any = null;
  overDate: any = null;
  teamMembers: any[] = [];
  // memberIds = [];

  constructor(private toastr: ToastrService, private store$: Store, private actions$: Actions) {
    this.getTeamMembers()
  }

  selectedMembers(members: any) {
    if (members.length) this.memberIds.emit(members);
    else this.memberIds.emit([]);
  }

  getTeamMembers() {
    this.store$.select(TeamMemberActions.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((result) => {
        if (result.length) {
          let res = Object.assign([], result)
          this.teamMembers = res.map((teamMember: any) => ({ name: `${teamMember.FirstName} ${teamMember.LastName}`, id: teamMember.Id})); 
          this.teamMembers.unshift({ name: 'Me', id: '-1', url: '', svg: '' })
            
        }
      })
  }

  onDateChange() {
    // **** Uncomment to prevent starting date from exceeding today's date
    // if (this.startingDate) {
    //   let curDate = new Date();
    //   let dateDiff = new DateHelper().dateDiff(curDate, this.startingDate);
    //    console.log()
      
    //   if (dateDiff == 'illegal' || dateDiff == 'invalid') {
    //     this.startingDate = new Date();
    //     this.toastr.warning('Start Date must be ahead of the current date and time', 'Not Allowed');
    //     return;
    //   }
    // }

    if (this.startingDate && this.overDate) {
      let dateDiff = new DateHelper().dateDiff(this.startingDate, this.overDate)
       console.log('Date Diff', dateDiff)

      if (dateDiff) {
        if (dateDiff == 'illegal' || dateDiff == 'invalid') 
          this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
        else {
          this.validDateRange.emit({ start: this.startingDate, end: this.overDate })
        }
      }
    }
  }
}
