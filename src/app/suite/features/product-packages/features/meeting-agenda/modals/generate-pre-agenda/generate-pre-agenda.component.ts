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
import { HttpHeaders } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-generate-pre-agenda',
  templateUrl: './generate-pre-agenda.component.html',
  styleUrls: ['./generate-pre-agenda.component.scss'],
})
export class GeneratePreAgendaComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  meetingId!: any;
  tenant: any;
  agenda: any = {};
  avatarCharacter: any;

  constructor(
    public dialogRef: MatDialogRef<GeneratePreAgendaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private meetingService: MeetingService,
    private store: Store,
    private route: ActivatedRoute,
    private agendaService: AgendaService,
    private toastr: ToastrService
  ) {
    this.meetingId = this.data.meetingId;
    this.initTenantUsers();

    this.store
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });
  }

  updateFormValue(data: string) {
    this.data.message = data;
  }

  close() {
    this.dialogRef.close();
  }

  generateAgenda(param: string) {
    const headers = new HttpHeaders({
      section: param,
    });

    return this.meetingService
      .createPreAgenda(
        `/calendar/meeting-creation-agenda?section=${param}`,
        this.data,
        { headers }
      )
      .pipe(
        takeUntil(this.unsubscribe$),
        catchError((err) => of({ error: err }))
      );
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.tenant = comp.tenant.Subdomain;

        this.getWelcomeMessage();
      });
  }

  getWelcomeMessage() {
    this.generateAgenda('welcome_and_purpose').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }
        try {
          console.log(data);
          this.agenda.meeting_title = data.meeting_title;
          this.agenda.meeting_start_datetime = data.meeting_start_datetime;
          this.agenda.meeting_location = data.meeting_location;
          this.agenda.meeting_link = data.meeting_link;
          this.agenda.welcome_and_purpose = data.data;
          this.agenda.welcome_and_purpose_duration =
            data.agenda_intervals.welcome_and_purpose_interval;
          this.getReports();
        } catch (error: any) {
          this.toastr.error(error.message);
          this.dialogRef.close();
          console.log(error);
          return;
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  getReports() {
    this.generateAgenda('reports_and_update').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }

        try {
          this.agenda.reports_and_update = data.data;
          this.agenda.reports_and_update_duration =
            data.agenda_intervals.reports_and_update_interval;
          // data.attendeesObject = data?.attendees;
          // data.attendees = Object.entries(data?.attendees).map(([key, value]: any) => ({
          //   Id: value?.Id || key,
          //   Email: value?.Email,
          //   LastName: value?.LastName,
          //   FirstName: value?.FirstName,
          //   ProfilePictureUrl: value?.ProfilePictureUrl,
          //   IsOwner: key === "MeetingOwner"
          // }));
          // this.agenda.attendees = data.attendees;
          this.getActionUpdates();
        } catch (err: any) {
          this.toastr.error(err.message);
          this.dialogRef.close();
          console.log(err);
          return;
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  getActionUpdates() {
    this.generateAgenda('action_items_update').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }
        try {
          this.agenda.action_items_update = data.data;
          this.agenda.action_items_update_duration =
            data.agenda_intervals.action_items_update_interval;
          this.getDiscussions();
        } catch (err: any) {
          this.toastr.error(err.message);
          this.dialogRef.close();
          console.log(err);
          return;
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  getDiscussions() {
    this.generateAgenda('discussions_and_decisions').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }
        try {
          this.agenda.discussions_and_decisions = data.data;
          this.agenda.discussions_and_decisions_duration =
            data.agenda_intervals.discussions_and_decisions_interval;
          this.getActionAssignments();
        } catch (err: any) {
          this.toastr.error(err.message);
          this.dialogRef.close();
          console.log(err);
          return;
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  getActionAssignments() {
    this.generateAgenda('action_items_assignments').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }
        try {
          this.agenda.action_items_assignments = data.data;
          this.agenda.action_items_assignments_duration =
            data.agenda_intervals.action_items_assignments_interval;
          this.getSummary();
        } catch (err: any) {
          this.toastr.error(err.message);
          this.dialogRef.close();
          console.log(err);
          return;
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  getSummary() {
    this.generateAgenda('summary').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }

        try {
          this.agenda.summary = data.data;
          this.agenda.summary_duration = data.agenda_intervals.summary_interval;
          this.getNextSteps();
        } catch (err: any) {
          this.toastr.error(err.message);
          this.dialogRef.close();
          console.log(err);
          return;
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  getNextSteps() {
    this.generateAgenda('next_steps').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }
        try {
          this.agenda.next_steps = data.next_steps;
          this.agenda.next_steps_duration =
            data.agenda_intervals.next_steps_interval;
          this.getQAClosing();
        } catch (err: any) {
          this.toastr.error(err.message);
          this.dialogRef.close();
          console.log(err);
          return;
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  getQAClosing() {
    this.generateAgenda('qa_closing').subscribe(
      (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.dialogRef.close();
          return;
        }
        try {
          this.agenda.qa_closing = data.data;
          this.agenda.qa_closing_duration =
            data.agenda_intervals.qa_closing_interval;
          console.log(this.agenda);
          this.dialogRef.close(this.agenda);
        } catch (err: any) {
          this.toastr.error(err.message);
          this.dialogRef.close();
          console.log(err);
        }
      },
      (err) => {
        this.toastr.error(err.message);
        this.dialogRef.close();
        console.log(err);
      }
    );
  }

  OnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
