import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentUserId } from '@store/auth.store';
import moment from 'moment';
import { ActivityLogService } from 'src/app/suite/features/shared/services/activity-log.service';

@Component({
  selector: 'app-activity-log',
  templateUrl: './activity-log.component.html',
  styleUrls: ['./activity-log.component.scss']
})
export class ActivityLogComponent {
  startDate = moment(new Date().setUTCHours(0, 0, 0, 0));
  endDate = new Date();
  selectedMemberIds: any[] = [];
  searchTerm: string = '';
  activityLog: any = []
  activityLoading: boolean = false;
  userId: string = '';
  activities: any = [];
  openFilter: boolean = false;

  filters: any = {
    date: 'Last Week',
    event: ['All'],
    member: [],
    team: []
  }

  constructor(private store: Store, private activity$: ActivityLogService) {
    this.store.select(selectCurrentUserId).subscribe({
      next: id => this.userId = id || ''
    })
  }

  ngOnInit(): void {
    this.getActivities()
  }

  getActivities() {
    let params = {
      Package: 'Joble',
      Duration: this.filters.date.replace(/\s/g, ''),
      EventCategory: this.filters.event,
      TeamIds: this.filters.team,
      SearchParam: "",
      MemberIds: [this.userId],
      PageNumber: 1,
      PageSize: 200
    }

    let activityFilters = {
      StartDate: moment(this.startDate).toISOString(),
      EndDate: moment(this.endDate).toISOString(),
      memberIds: this.selectedMemberIds,
      EventCategory: 'All',
      SearchParam: this.searchTerm,
      UserId: this.userId,
      ShareId: ''
    }

    this.activityLoading = true
    this.activity$.fetchNewActivityLogs(params)
      .subscribe({
        next: res => {
          this.activities = res.Data.Activities
          this.activityLoading = false
          let dates = Object.keys(this.activities).reverse()
          // let dates = Object.keys(this.activities)
          this.activityLog = []
          dates.map((act: any) => {
            let logs = {
              date: act.split(' ')[0],
              open: false,
              logs: this.getLogs(act)
            }
            this.activityLog.push(logs)
          })
        }
      })
  }

  getLogs(act: any) {
    let k: any = []
    k = this.activities[act].map((log: any) => {
      return {
        time: log.CreatedAt,
        topic: log.EventCategory + ': ' + log.Description,
        keywords: [log.By, log.EventCategory],
        files: log.LogAttachments
      }
    })
    console.log(k);
    return k
  }


  formatTopic(log: any) {
    let k = log.topic;
    log.keywords.map((term: string) => {
      k = k.replace(`${term}`, `<span class="keyword">${term}</span>`)
    })

    let element = document.querySelectorAll('span')
    if (element) element.forEach((t, i) => {
      if (t.className == 'keyword') {
        t.style.color = '#008cfe'
      }
    })
    return k
  }

  applyFilter(filter: any) {
    filter.date = filter.date.selected
    this.filters = filter
    this.openFilter = false
    this.getActivities()
  }
}
