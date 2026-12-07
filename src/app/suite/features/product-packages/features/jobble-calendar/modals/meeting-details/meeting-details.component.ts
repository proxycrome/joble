import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { map, Subject, take, takeUntil } from 'rxjs';
import { IMeeting, responseParams } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { environment } from 'src/environments/environments';
import { ShareMeetingComponent } from '../share-meeting/share-meeting.component';
import { ConfirmationModalComponent } from '../confirmation-modal/confirmation-modal.component';
import { EditMeetingComponent } from '../edit-meeting/edit-meeting.component';
import { CancelMeetingComponent } from '../cancel-meeting/cancel-meeting.component';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import { PersistUserService } from 'src/app/suite/features/shared/services/persist-user.service';
import * as moment from 'moment';

export interface meetFile {
  MeetingId: string,
  FileName: string,
  SignedUrl: string,
  FullFileName: string
}
@Component({
  selector: 'app-meeting-details',
  templateUrl: './meeting-details.component.html',
  styleUrls: ['./meeting-details.component.scss']
})
export class MeetingDetailsComponent implements OnInit{
  selectedEvent: any;
  members: any;
  copied!: boolean;
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  userId: string = '';
  user: any;
  going: string = ''
  remind: boolean = true;
  selectedMeeting!: IMeeting;
  private readonly editMeetingRoute = '/suite/pkg/calendar/edit-meeting';
  private unsubscribe$: Subject<void> = new Subject();
  attachments!: meetFile[];
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<MeetingDetailsComponent>,
    private toastr: ToastrService,
    private notifier: NotifierService,
    private calenderService: MeetingService,
    private calService: CalendarDateService,
    private persist$: PersistUserService,
    private router: Router,
    private dialog: MatDialog,
  ) {
    this.selectedEvent = this.data?.event;
    this.userId = this.data?.userID;
    this.user = this.data?.user;
  }
  
  ngOnInit(): void {
    this.getMeetingDocument()
  }

  close(){
    this.dialogRef.close()
  }

  meeting(meta: any) {
    let link = meta.MeetingLink || meta.ExternalMeeting.MeetingLink;
    this.persist$.updateMeetingUser({link: link})
    // window.open(link, '_blank')
  }

  gotoAgenda(id: string): void {
    this.close();
    this.router.navigate(['/suite/pkg/calendar/meeting-agenda', id]);
  }

  getEndTime(date: Date, duration: number){
    return moment(date, 'hh:mm a').add(duration, 'm').format('hh:mm a')
  }
  meetingLink(linked: any) {
    let link = linked;
    window.open(link, '_blank')


  }

  link(link: string) {
    let l = link;
    return l
  }
  
  getInitials(text: any) {
    return `${text.FirstName.slice(0, 1)}${text.LastName.slice(0, 1)}`
  }

  copy(meta: any) {
    if (meta) {
      this.copied = true
      setTimeout(() => {
        this.copied = false
      }, 1000);
      this.toastr.info('Copied Successfully', 'Copied')
    }
  }

  isgoing(stat: string) {
    this.going = stat
    this.processingResponse()
  }

  processingResponse() {
    this.notifier.loading.next(true)
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '');
    const subdomain = currentUser?.entities[this.userId].userCompany.tenant.Subdomain;
    console.log(subdomain);
    
    let payload: responseParams = {
      MeetingId: this.selectedEvent.id,
      AcceptedUser: this.userId,
      ResponseType: this.going,
      Invitee: this.selectedEvent.meta.CreatedBy,
      InviteeEmail: this.user.Email,
      AcceptedUserEmail: this.user.Email,
      subdomain
    }

    this.calenderService.processMeetingResponse(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: res => {
          this.notifier.loading.next(false)
          if (res['ResponseCode'] == '200') {
            this.toastr.success(res['ResponseMessage'], 'Success')
          } else {
            this.toastr.error(res['ResponseMessage'] || res, 'Success')
          }
        }, error: err => {
          this.notifier.loading.next(false)
          this.toastr.error(err.error['ResponseMessage'] || err.error, 'Success')
        }
      })
  }

  cancelMeeting() {
    this.cancelDialog('Delete Meeting')
  }

  cancelExternalMeeting(){
    window.open(this.selectedEvent?.meta?.CancelMeetingLink, '_blank')
  }

  editExternalMeeting(){
    window.open(this.selectedEvent?.meta?.ReScheduleMeetingLink, '_blank')
  }

  deleteMeeting() {
    this.confirmationDialog(`Are you sure you want to delete this meeting (${this.selectedEvent.Name})?`, 'Delete Meeting')
  }

  confirmationDialog(question: string, key: string): void {
    const dialogRef = this.dialog.open(ConfirmationModalComponent, {
      data: { question: question, key: key },
      panelClass: 'confirmation-modal',
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.calenderService
        .deleteMeeting(this.selectedEvent.id, this.userId)
        .pipe(take(1))
        .subscribe({
          next: () =>{
            this.calService.newmeetingsubject.next(true)
            this.toastr.info('The Meeting is Deleted')
            this.close()
          },
          error: (err: HttpErrorResponse) => {
            console.log(err);
            
            const errorMessage =
              err?.error?.ResponseMessage ||
              'An error occurred. Kindly try again later';
            this.toastr.error(errorMessage, 'Oops!');
          },
        });
      }
    })
  }

  cancelDialog(key: string): void {
    const dialogRef = this.dialog.open(CancelMeetingComponent, {
      data: { key: key },
      panelClass: 'confirmation-modal',
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.calenderService
        .deleteMeeting(this.selectedEvent.id, this.userId)
        .pipe(take(1))
        .subscribe({
          next: () =>{
            this.calService.newmeetingsubject.next(true)
            this.toastr.info('The Meeting is Canceled')
            this.close()
          },
          error: (err: HttpErrorResponse) => {
            console.log(err);
            
            const errorMessage =
              err?.error?.ResponseMessage ||
              'An error occurred. Kindly try again later';
            this.toastr.error(errorMessage, 'Oops!');
          },
        });
      }
    })
  }

  shareMeeting() {
    this.close();
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '35em';
    dialogConfig.maxWidth = '100%';
    dialogConfig.data = {
      url: this.selectedEvent?.meta?.MeetingLink || this.selectedEvent?.meta?.ExternalMeeting?.BookingLink,
    },
    dialogConfig.panelClass = 'successful-meeting-creation-modal'
    this.dialog.open(ShareMeetingComponent, dialogConfig).afterClosed().subscribe({
      next: res => {}
    });
  }

  editMeeting() {
    this.close();
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '35em';
    dialogConfig.maxWidth = '100%';
    dialogConfig.data = this.selectedEvent
    dialogConfig.panelClass = 'edit-creation-modal'
    this.dialog.open(EditMeetingComponent, dialogConfig).afterClosed().subscribe({
      next: res => {}
    });
  }

  gotoReport(id: string){
    this.close();
    this.router.navigate(['/suite/pkg/calendar/report', id]);
  }

  getMeetingDocument(){
    this.calenderService.getMeetingDocument(this.selectedEvent.id).pipe(
      map((e: any) => e.Data  as meetFile[]),
      takeUntil(this.unsubscribe$)
    ).subscribe(
      (e) => this.attachments = e
    )
  }

  async openAttachments(){
    this.attachments.forEach((i, index) => {
      setTimeout(() => {
        window.open(i.SignedUrl, '_blank')
      }, index * 500);
    });
  }
}
