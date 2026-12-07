import { Component, Inject, LOCALE_ID } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';

@Component({
  selector: 'app-cancel-booking',
  templateUrl: './cancel-booking.component.html',
  styleUrls: ['./cancel-booking.component.scss']
})
export class CancelBookingComponent {
  private unsubscribe$: Subject<void> = new Subject();
  bookingId: any;
  userEmail: any;
  currentBooking: any;
  booking: any;
  message: string = '';
  pageLoading: boolean = true;
  step: number = 1;
  reason = new FormControl('', [Validators.required]);
  saveLoading: boolean = false;
  
  constructor(
    private meeting$: MeetingService,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
    private toastr$: ToastrService,
    @Inject(LOCALE_ID) public localeValue: string,
  ) {
    this.activatedRoute.params.subscribe((el: any) => {this.bookingId = el.id, this.userEmail = el.email})
  }

  ngOnInit(): void {
    this.getBooking()
    this.getBooked()
  }

  getBooking(){
    this.meeting$.getExternalMeetingbyId(this.bookingId)
    .pipe(takeUntil(this.unsubscribe$)) 
    .subscribe({
      next: res=>{
        if(res){
          this.currentBooking = res.Data.ExternalMeeting
          // this.bookUser = res.Data.CreatedBy

          // this.timePeriod = this.currentBooking?.PersonalSchedule.TimeBreakDown.split(',')
        }
      }
    })
  }

  getBooked(){
    this.message = ''
    this.meeting$.getBookedExternalMeeting(this.bookingId)
    .pipe(takeUntil(this.unsubscribe$)) 
    .subscribe({
      next: res=>{
        if(res['Data'].length){
          this.booking = res['Data'].find((e: any) => e.Email == this.userEmail)
          if(!this.booking){
            this.message = 'Your booking cannot be found';
            return
          }
        }else{
          this.message = 'No booking found under this meeting';
        }
        this.pageLoading = false
      }
    })
    this.pageLoading = false
  }

  onSubmit(){
    this.saveLoading = true
    let reason = this.reason.value || ''
    this.meeting$.cancelExternalBookedMeeting(this.booking.Id, reason)
    .pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: res=>{
        if(res['ResponseCode'] == '200'){
          this.step = 2
          this.toastr$.success(res.ResponseMessage, 'Success')
        }else{
          this.toastr$.error(res.ResponseMessage, 'Error')
        }
      }, error: err=>{
        this.toastr$.error(err.error.ResponseMessage || err.error, 'Error')
      }
    })
  }
}
