import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCurrentUserId } from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'external-meeting-card',
  templateUrl: './external-meeting-card.component.html',
  styleUrls: ['./external-meeting-card.component.scss']
})
export class ExternalMeetingCardComponent {
  // @Input() cardType = "One-on-One";
  // @Input() turnedOn = true;
  @Input() isSelected = false;
  @Input() data: any;
  @Output() refresh: EventEmitter<any> = new EventEmitter<any>()

  private unsubscribe$: Subject<void> = new Subject();
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  lockLoading: boolean = false;
  turnedOn!: boolean;
  userid: string | undefined;
  constructor(private router: Router, private snackBar: MatSnackBar, private meeting$: MeetingService, private toastr$: ToastrService, private store$: Store) {
    this.store$.select(selectCurrentUserId).subscribe(id => this.userid = id)
  }

  ngOnInit(): void{
    this.turnedOn = this.data.IsLocked
  }

  openLivePage(){
      this.router.navigateByUrl(`/booking/${this.data.Id}`)

    // this.router.navigate([`${this.data.BookingLink}`])
    // if(this.data.ExternalMeetingType == 'OneOnOne'){
    //   this.router.navigateByUrl(`/booking/${this.data.Id}`)    
    // }else {
    //   let meet = this.data.MeetingLink.replace('meet', 'meets')
    //   window.open(meet)
    // }
  }

  copy(meta: any){
    if(meta){
      this.snackBar.open('Copied Successful', 'Dismiss', {
        duration: 2000
      })
    }
  }

  editMeeting(){
    let type: string;

    switch (this.data.ExternalMeetingType) {
      case 'RoundRobin':
        type = 'round-robin'    
        break;
      case 'OneOnOne':
        type = 'one-on-one' 
        break;
      case 'Group':
        type = 'group'    
        break;
      default:
        type = 'one-on-one' 
        break;
    }
    let link = `/suite/pkg/calendar/create-external-meeting/${type}`
    console.log(link);
    this.router.navigate([link], {queryParams: {'id': this.data.Id}})
  }

  lock(){
    this.lockLoading = true
    let lock = !this.turnedOn
    this.meeting$.lockExternalMeeting(this.data.Id, lock).pipe(takeUntil(this.unsubscribe$))
    .subscribe({
      next: res=>{
        this.lockLoading = false
        if(res['ResponseCode'] == '200'){
          this.toastr$.success(res['ResponseMessage'], 'Success')
          this.turnedOn = !this.turnedOn
          this.refresh.emit()
        }else{
          this.toastr$.error(res['ResponseMessage'], 'Error')
        }
      }, error: err=>{
        this.lockLoading = false
        this.toastr$.error(err.error['ResponseMessage'], 'Error')
      }
    })
  }
}
