import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-external-meeting-dashboard-page',
  templateUrl: './external-meeting-dashboard-page.component.html',
  styleUrls: ['./external-meeting-dashboard-page.component.scss']
})
export class ExternalMeetingDashboardPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  selectedTab = "Personal";
  showMeetingOptions = false;
  showMeetingListPage = false;
  userId: any;
  externalMeetings: any = [];
  personalMeetings: any = [];
  allExternalMeetings: any = [];
  rawMeetings: any;

  loading: Boolean = false;
  externalMeetingsError: any;

  constructor(
    private location: Location,
    private router: Router,
    private toastr$: ToastrService,
    private notifier: NotifierService,
    private meeting$: MeetingService,
  ) { }

  ngOnInit(): void {
    this.getExternalMeeting()
  }

  getExternalMeeting(){
    this.notifier.updateLoading(true)
    this.loading = true
    this.meeting$.getExternalMeeting().pipe(takeUntil(this.unsubscribe$))
    .subscribe({
      next: res=>{
        this.notifier.updateLoading(false)
        this.loading = false
        if(res['ResponseCode'] == '200'){
          // this.toastr$.success(res['ResponseMessage'], 'Success')
          this.externalMeetings = res['Data'].ExternalMeetings
          this.personalMeetings = res['Data'].PersonalSchedules
        }
      },error: err=>{
        this.externalMeetingsError = err['error'].ResponseMessage
        this.loading = false
        this.notifier.updateLoading(false)
      }
    })
    
    this.meeting$.getAllExternalMeeting().pipe(takeUntil(this.unsubscribe$))
    .subscribe({
      next: res=>{
        this.notifier.updateLoading(false)
        if(res['ResponseCode'] == '200'){
          // this.toastr$.success(res['ResponseMessage'], 'Success')
          this.rawMeetings = res
          let meet = res['Data'].map((a: any) => a.ExternalMeeting)
          this.allExternalMeetings = [...meet]
          this.notifier.updateLoading(false)
          this.loading = false
          console.log({allExternalMeetings: this.allExternalMeetings});
          console.log({res});
        }
      },error: err=>{
        this.loading = false
        this.notifier.updateLoading(false)
      }
    })
  }

  goBack() {
    this.location.back();
  }

  closeModal(status: boolean){
    this.showMeetingOptions = status
  }
}
