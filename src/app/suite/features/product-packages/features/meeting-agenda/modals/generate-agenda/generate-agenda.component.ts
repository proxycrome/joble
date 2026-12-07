import { Component, Inject, OnDestroy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs';
import { AgendaService } from 'src/app/suite/features/shared/services/agenda.service';
import { environment } from 'src/environments/environments';
import { Store } from '@ngrx/store';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ActivatedRoute } from '@angular/router';
import * as AuthActions from '@store/auth.store';
import * as aiActions from '@store/ai-avatar.store';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-generate-agenda',
  templateUrl: './generate-agenda.component.html',
  styleUrls: ['./generate-agenda.component.scss']
})
export class GenerateAgendaComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  meetingId!: any;
  tenant: any;
  agenda: any;
  avatarCharacter: any;

  constructor(
    public dialogRef: MatDialogRef<GenerateAgendaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private meetingService: MeetingService,
    private store: Store,
    private toastr: ToastrService,
  ) {
    this.meetingId = this.data.meetingId;
    this.initTenantUsers();

    this.store.select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe$)).subscribe((avatar: any) => {
        this.avatarCharacter = avatar
      }
    )
  }

  updateFormValue(data: string){
    this.data.message = data;
  }

  close(){
    this.dialogRef.close();
  }

  generateAgenda(){
    this.genWelcome();
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.tenant = comp.tenant.Subdomain;
        this.generateAgenda();
      });
  }

  OnDestroy(){
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  genWelcome(){
    this.meetingService.getAIData(
      `/calendar/meeting-agenda/welcome_and_purpose?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.genReports_and_update(),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)})
  }
  
  genReports_and_update(){
    this.meetingService.getAIData(
      `/calendar/meeting-agenda/reports_and_update?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.genAction_items_update(),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)})
  }
  
  genAction_items_update(){
    this.meetingService.getAIData(
      `/calendar/meeting-agenda/action_items_update?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.genDiscussions_and_decisions(),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)})
  }
  
  genDiscussions_and_decisions(){
    this.meetingService.getAIData(
      `/calendar/meeting-agenda/discussions_and_decisions?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.genAction_items_assignments(),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)})
  }
  
  genAction_items_assignments(){
    this.meetingService.getAIData(
      `/calendar/meeting-agenda/action_items_assignments?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.genSummary(),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)})
  }
  
  genSummary(){
    this.meetingService.getAIData(
      `/calendar/meeting-agenda/summary?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.genNext_steps(),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)})
  }
  
  genNext_steps(){
    this.meetingService.getAIData(
      `/calendar/meeting-agenda/next_steps?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.genQa_closing(),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)});
  }
  
  genQa_closing() {
    this.meetingService.getAIData(
    `/calendar/meeting-agenda/qa_closing?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
    ).pipe(takeUntil(this.unsubscribe$), catchError(err => of({ error: err })))
    .subscribe(reports => this.dialogRef.close(true),
    (err: any) => {
      this.toastr.error(err.message)
      this.dialogRef.close(true)})
  }
}
