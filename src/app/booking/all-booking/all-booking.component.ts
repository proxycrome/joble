import { Component, ElementRef, ViewChild } from '@angular/core';
import { MatDatepicker } from '@angular/material/datepicker';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subject, map, startWith, takeUntil } from 'rxjs';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';

interface sessionTemplate {
  id: string
  name: string
  photoURL: string
  avatarText: string
  role: string
  meetings: any[]
}

@Component({
  selector: 'app-all-booking',
  templateUrl: './all-booking.component.html',
  styleUrls: ['./all-booking.component.scss']
})
export class AllBookingComponent {
  private unsubscribe$: Subject<void> = new Subject();
  @ViewChild('keepOpen') _input!: ElementRef;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  pageLoading: boolean = true;
  
  companyUser: any;
  sessionList: any = [];
  externalMeetings: any = [];
  child: any;
  date: any;
  time: any;
  step: number = 1;
  guests: any;

  userTenantTeamMembers$ = this.meeting$.getTeamMembers().pipe(
    startWith([]),
    map((data) =>
      data.map(
        (user) =>
          ({
            ...user,
            id: user.Id,
            email: user.Email,
            name: `${user.FirstName} ${user.LastName}`,
            photoURL: user.ProfilePictureUrl,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(0,1)}`,
          })
      )
    ),
  );
  userTeamMembers: any = [];
  currentBooking: any;
  timeZoneList = TIME_ZONES
  timeZoneListFilter = TIME_ZONES
  timezone: any;
  timePeriod: any = [];
  type: any;
  periodsArray: any = [];
  
  constructor(
    private store$: Store,
    private meeting$: MeetingService,
    private toastr$: ToastrService,
    private route$: ActivatedRoute,
    private toastr: ToastrService,
  ) {
    this.store$.select(selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((el: any) => this.companyUser = el)

    this.route$.queryParams
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((param: any) => this.type = param['type'])
  }

  ngOnInit(): void{
    this.userTenantTeamMembers$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((el: any) => {
      this.userTeamMembers = el
      if(this.userTeamMembers.length){
        this.getExternalMeeting()
      }
    })

    let zone = this.timeZoneList.find((el: any) => el.id == 'WAT')
    this.timezone = zone
  }

  getExternalMeeting(){
    this.meeting$.getAllExternalMeeting().pipe(takeUntil(this.unsubscribe$))
    .subscribe({
      next: res=>{
        if(res['ResponseCode'] == '200'){
          this.externalMeetings = res['Data']
          
          this.formatSession()
          // this.personalMeetings = res['Data'].PersonalSchedules
        }else{
          this.toastr$.error(res['ResponseMessage'], 'Error')
        }
      }, error: err=>{
        this.toastr$.error(err.error.message['ResponseMessage'] || err.message, 'Error')
      }
    })
  }

  openCalendar(picker: MatDatepicker<Date>) {
    console.log('triggered');
    this.setPeriods()
    setTimeout(() => {
      picker.open();
    }, 500);
    // this._input.nativeElement.click()
  }

  myFilter = (d: Date | null): boolean => {
    const day = (d || new Date()).getDay();
    let shedu = this.currentBooking.PersonalSchedules
    let exist = shedu.find((e: any) => day == this.getrevDay(e.Day))
    if(exist) return true
    else return false
  };

  getTimePeriods(){
    this.periodsArray = []     
    this.currentBooking.PersonalSchedules.map((a: any) => {
      let hasday = this.periodsArray.find((e: any) => e.day == a.Day)
      if(hasday){
        hasday.times.push(...a.TimeBreakDown.split(','))
      }else this.periodsArray.push({day: a.Day, times: a.TimeBreakDown? [...a.TimeBreakDown.split(',')] : []})
    })
  }

  setPeriods(){
    let today = moment(this.date).add(1, 'day').isSameOrAfter()
    if(today){
      if(this.date){
        let day = this.getDay(new Date(this.date).getDay())
        this.timePeriod = this.periodsArray.find((a: any) => a.day == day)?.times
        if(!this.timePeriod){
          this.date = null
          this.toastr.warning('No session remaining for ' + day)
        }
      }
    }else{
      this.date = null
      this.toastr.warning('You cannot select a past date', 'Warning')
    }
  }

  getDay(day: number){
    return day == 1 ? 'Monday' : day == 2 ? 'Tuesday' : day == 3 ? 'Wednesday' : day == 4 ? 'Thursday' : day == 5 ? 'Friday' : day == 6 ? 'Saturday' : day == 7 ? 'Sunday' : ''
  }

  getrevDay(day: string){
    return day == 'Monday' ? 1 : day == 'Tuesday' ? 2 : day == 'Wednesday' ? 3 : day ==  'Thursday' ? 4 : day == 'Friday' ? 5 : day == 'Saturday' ? 6 : day == 'Sunday' ? 0 : 8
  }

  formatSession(){
    this.externalMeetings.map((el: any) => {
      let user = this.getOwnerData(el.ExternalMeeting.MeetingOwnerId)
      
      if(user){
        if(this.sessionList.find((e: any) => e.id == user.id)){
           console.log(user);
          this.sessionList.filter((e: any) =>{
            if(e.id == user.id){
              e.meetings.push(el.ExternalMeeting)
            }
          })
        }else{
          let type: sessionTemplate = {
            id: user.id,
            name: user.name,
            photoURL: user.photoURL,
            avatarText: user.avatarText,
            role: user.RoleName,
            meetings: [el.ExternalMeeting]
          }
          this.sessionList.push(type)
        }
      }
    })
    this.pageLoading = false
    if(this.type == 'Personal'){
      console.log(this.sessionList);
      let me = this.sessionList.find((el: any) => el.id == this.companyUser.user.Id)
      if(me) this.selectSession(me)
    }
  }

  getOwnerData(owner: string){
    let user = this.userTeamMembers.find((e: any) => e.id == owner)
    return user
  }

  selectSession(sess: any){
    this.child = sess
    this.currentBooking = this.child.meetings[0]
  }

  selectMeeting(meeting: any){
    this.currentBooking = meeting
    if(this.currentBooking.PersonalSchedules.length) this.getTimePeriods()
    this.timePeriod = this.currentBooking?.PersonalSchedule.TimeBreakDown.split(',')
  }

  getTime(sess: any, type: string){
    let min: string
    let durations = sess.meetings.map((a: any) => a.MeetingDuration)
    let minimum = type == 'min' ? Math.min(...durations) : Math.max(...durations)

    if(minimum < 60){
      min = minimum + ' mins';
    }else{
      let hour = minimum / 60
      let minutes = minimum % 60

      min =minutes > 0 ?  hour.toFixed(0) + ' hr' + minutes + ' mins' : hour.toFixed(0) + ' hr'
    }
    return min
  }

  onKey(value: any) {
    this.timeZoneList = this.search(value);
  }

  search(value: any) {
    let filter = value.toLowerCase();
    return this.timeZoneListFilter.filter((option: any) => option.name.toLowerCase().includes(filter));
  }

  next(data: any){    
    this.guests = data; 
    this.step = this.step + 1
     console.log(this.guests, this.step);
  }
  
  checkMinDate(min: any){
    if(moment().isAfter(min)) return moment().toDate()
    else return min
  }
}
