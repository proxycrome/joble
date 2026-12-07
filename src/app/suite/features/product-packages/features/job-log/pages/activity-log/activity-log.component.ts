import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, takeUntil, map } from 'rxjs';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { environment } from 'src/environments/environments';
import * as LogActions from '@store/activity-log.store';
import * as AuthActions from '@store/auth.store';
import * as moment from 'moment';
import { MONTHS } from 'src/app/suite/features/shared/constants/dates';

@Component({
  selector: 'app-activity-log',
  templateUrl: './activity-log.component.html',
  styleUrls: ['./activity-log.component.scss']
})
export class ActivityLogComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;

  today = new Date();
  startDate = moment(new Date().setUTCHours(0,0,0,0));
  endDate = new Date();
  selectedMemberIds: any[] = [];

  borderColors = [
    '#AAD9FF',
    '#F2DAF7',
    '#CFE8DA',
  ]

  filterList: any = MONTHS
  selectedFilter: string = 'time'

  remainingTime: any = {
    '9:00 PM': [],
    '10:00 PM': [],
    '11:00 PM': [],
    '12:00 AM': [],
    '1:00 AM': [],
    '2:00 AM': [],
    '3:00 AM': [],
    '4:00 AM': [],
    '5:00 AM': [],
    '6:00 AM': [],
    '7:00 AM': [],
  }

  activities: any = [];

  activityLogs$: Observable<any>;
  logTimeKeys: string[] = [];
  hasError$: Observable<any>;
  private unsubscribe: Subject<void> = new Subject();

  userId = '';
  eventCategory = 'All';
  selectedMonth: any;
  selectedDay: any;
  shareId: any;
  shareUser: string = 'Own';

  constructor(
    private location: Location, 
    private dialog: MatDialog, 
    private store$: Store, 
    private router: Router, 
    private route$: ActivatedRoute,
    private notifier: NotifierService,
    private toastr: ToastrService,
    private actions$: Actions) {

    this.hasError$ = this.actions$.pipe(ofType(LogActions.fetchActivityLogsFailure));
    this.activityLogs$ = this.actions$.pipe(ofType(LogActions.fetchActivityLogsSuccess));

    this.initTenantUsers();

    this.route$.queryParams.subscribe((param) =>{
      if(param['shareId']){
        this.shareId = param['shareId']
        this.fetchActivityData('')
      }
    })
  }

  ngOnInit(): void {
    let month = new Date().getMonth()
    this.selectedDay = new Date().getDate()
    this.selectedMonth = MONTHS.find((m: any) => m.code == month + 1)
  }

  selectFilter(val: any){
    console.log(this.selectedFilter, val);
    
    if(this.selectedFilter == 'month'){
      this.selectedMonth = val
      this.filterList = new Array(val.days).fill(true).map((e,i) => i + 1)
      this.selectedFilter = 'day'
    }else if(this.selectedFilter == 'day'){
      this.selectedDay = val
      this.startDate = moment().set('month', this.selectedMonth.code - 1).set('date', val).set('hour', 0)
      this.endDate = moment().set('month', this.selectedMonth.code -1).set('date', val).set('hour', 23).toDate()
      this.fetchActivityData('')
      this.selectedFilter = 'time'
    }else{
      this.selectedMonth = ''
      this.selectedDay = null
      this.selectedFilter = 'month'
      this.filterList = MONTHS
    }
  }

  vision(x: any) {
     console.log(x)
  }

  validDateRange(range: any) {
     console.log(range);
    this.startDate = range['start'];
    this.endDate = range['end'];
    this.fetchActivityData('')
  }
  
  activityType(type: string) {
     console.log(type);
    this.eventCategory = type
    this.fetchActivityData('')
  }
  
  memberIds(ids: any[]) {
     console.log(ids);
    if (ids.includes('-1')) {
      this.selectedMemberIds = ids.filter(id => id != '-1'); // -1 represents the userId
      if (this.userId) this.selectedMemberIds.push(this.userId) //Include actual userId
    } else {
      this.selectedMemberIds = ids;
    }
    this.fetchActivityData('')
  }

  resetFilter(){
    this.selectedMemberIds = [];
    this.fetchActivityData('')
  }

  fetchActivityData(searchTerm: string) {
    // StartDate: new Date(this.startDate).toISOString(),
    // EndDate: new Date(this.endDate).toISOString(),
    let activityFilters = {
      StartDate: moment(this.startDate).toISOString(),
      EndDate: moment(this.endDate).toISOString(),
      memberIds: this.selectedMemberIds,
      EventCategory: this.eventCategory,
      SearchParam: searchTerm,
      UserId: this.userId,
      ShareId: this.shareId || ''
    }

    this.store$.dispatch(LogActions.fetchActivityLogs({ activityFilters }));

    this.activityLogs$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
       console.log(data);
      if (data['result']) {
        this.activities = [];
        this.shareUser = data.result.ActivitiesFor
        for (const [key, value] of Object.entries(data.result.Activities)) {
          this.activities.push({ time: key, activity: value })
        }
        for (const [key, value] of Object.entries(this.remainingTime)){
          this.activities.push({time: key, activity: value})
        }
      }
    })
  }

  initTenantUsers() {
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
        if (this.userId) this.fetchActivityData('')
      });
  }

  // { id: 'date', name: 'Date'},
  filterOptions = [
    { id: 'activity-type', name: 'Activity Type'},
    { id: 'team-member', name: 'Team Member'},
    { id: 'team', name: 'Team'},
  ];

  selectedFilterOptions: string[] = [];

  selectedFilters(filters: string[]) {
     console.log(filters)
    if (filters.length) {
      this.selectedFilterOptions = filters.filter(f => f != '-1')
    } else this.selectedFilterOptions = [];
  }

  goBack() {
    this.location.back();
  }

  toggleAccordian(event: any, index: number) {
    const element = event.target;
    element.classList.toggle("active");
    if (this.activities[index].isActive) {
      this.activities[index].isActive = false;
    } else {
      this.activities[index].isActive = true;
    }
    const panel = element.nextElementSibling;
    if (panel.style.maxHeight) {
      panel.style.maxHeight = null;
    } else {
      panel.style.maxHeight = panel.scrollHeight + "px";
    }
  }

invokeModal(target: string): void {
    const dialogRef = this.dialog.open(GenericModalContainer, {
      data: { closeBtn: true, switch: target, data: {start: this.startDate, end: this.endDate} }
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
       console.log(result);
    })
  }
}
