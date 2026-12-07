import { DatePipe, NgFor, NgIf, SlicePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Store } from '@ngrx/store';
import {
  BookedExternalMeeting,
  ExternalMember,
  IMeeting,
  ITeamMember,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';
import * as AuthStore from '@store/auth.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Router, RouterLink } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { environment } from 'src/environments/environments';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ConfirmationModalComponent } from '../../modals/confirmation-modal/confirmation-modal.component';
import { Subject, take, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { CancelMeetingComponent } from '../../modals/cancel-meeting/cancel-meeting.component';
import { MeetingDetailsComponent } from '../../modals/meeting-details/meeting-details.component';
import { MatButtonModule } from '@angular/material/button';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

@Component({
  selector: 'app-meeting-card',
  standalone: true,
  imports: [
    SharedAvatarModule,
    DatePipe,
    NgIf,
    RouterLink,
    MatMenuModule,
    NgFor,
    SlicePipe,
    MatButtonModule,
  ],
  templateUrl: './meeting-card.component.html',
  styleUrls: ['./meeting-card.component.scss'],
})
export class MeetingCardComponent implements OnInit, OnChanges {
  @Input({ required: true }) meeting!: IMeeting | BookedExternalMeeting;
  @Output() deleted = new EventEmitter<IMeeting | BookedExternalMeeting>();
  @Output() canceled = new EventEmitter<IMeeting | BookedExternalMeeting>();

  public currentUser?: UserModel | null;
  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public unsubscribe$ = new Subject<void>();
  public members: TeamMemberModel[] = [];

  constructor(
    private readonly dialog: MatDialog,
    private readonly meetingService: MeetingService,
    private readonly router: Router,
    private readonly store: Store,
    private readonly toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.store.select(AuthStore.selectCurrentUser).subscribe((user) => {
      this.currentUser = user;
      this.setMembers();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.setMembers();
  }

  get startDate() {
    return this.meeting.StartDate;
  }

  get createdBy() {
    if ('CreatedBy' in this.meeting) {
      return this.meeting.CreatedBy;
    }

    return this.meeting.FullName;
  }

  get isOwner() {
    return this.createdBy === this.currentUser?.Id;
  }

  get editMeetingLink() {
    return `/suite/pkg/calendar/edit-meeting/${this.meeting.Id}`;
  }

  get owner() {
    if ('MeetingOwner' in this.meeting) return this.meeting?.MeetingOwner;
    return null;
  }

  get ownerName() {
    if ('FullName' in this.meeting) {
      return this.meeting.FullName;
    }

    const owner = this.owner;
    return `${owner?.FirstName} ${owner?.LastName}`.trim();
  }

  get ownerProfilePicture() {
    return this.owner?.ProfilePictureUrl ?? '';
  }

  get frequency() {
    if ('ExternalMeeting' in this.meeting) {
      return 'External';
    }

    return (
      this.meeting?.CustomFrequency?.RepeatEvery ||
      this.meeting?.Frequency ||
      'Custom Meeting'
    );
  }

  get name() {
    if ('ExternalMeeting' in this.meeting) {
      return this.meeting.ExternalMeeting.MeetingName;
    }
    return this.meeting.Name;
  }

  // get members(): ITeamMember[] {
  //   if ('ExternalMeeting' in this.meeting) {
  //     return [
  //       {
  //         Id: this.currentUser?.Id ?? '',
  //         Address: '',
  //         FirstName: this.currentUser?.userProfile?.FirstName ?? '',
  //         LastName: this.currentUser?.userProfile?.LastName ?? '',
  //         Email: this.currentUser?.Email ?? '',
  //         Bio: '',
  //         PhoneNumber: '',
  //         Country: '',
  //         State: '',
  //         IsVerified: false,
  //         ProfilePictureUrl: this.currentUser?.userProfile?.ProfilePictureUrl,
  //       },
  //     ];
  //   }

  //   return this.meeting.Members ?? [];
  // }

  get externalTeamMembers(): ExternalMember[] {
    return [];
  }

  get externalOrganizer() {
    const user: ITeamMember = {
      FirstName: '',
      LastName: '',
      Address: '',
      Bio: '',
      Country: '',
      Email: '',
      Id: '',
      IsVerified: false,
      IsExternal: true,
      PhoneNumber: '',
      State: '',
    };

    if ('ExternalMeeting' in this.meeting) {
      user.FirstName = this.meeting.FullName;
      user.Email = this.meeting.Email;
      user.PhoneNumber = this.meeting.Location;
    }

    return user;
  }

  setMembers(): void {
    let members: TeamMemberModel[] = [];
    if ('ExternalMeeting' in this.meeting) {
      members =
        this.currentUser && this.currentUser.userProfile
          ? [this.currentUser?.userProfile as any]
          : [];
      members = [...members, this.externalOrganizer];
      if (this.meeting.GuestEmails) {
        const guests: string = this.meeting.GuestEmails as any;

        if (guests) {
          for (const email of guests.split(',')) {
            members.push({
              FirstName: email.split('@')[0],
              LastName: '',
              Email: email.trim(),
              Id: '',
              IsExternal: true,
            });
          }
        }
      }
      members.push(...this.meeting.InternalMembers);
    } else {
      members = [
        ...(this.meeting.MeetingOwner ? [this.meeting.MeetingOwner] : []),
        ...((this.meeting?.Members as any) ?? []),
      ];
    }
    this.members = members;
  }

  deleteMeeting() {
    this.confirmationDialog(
      `Are you sure you want to delete this meeting (${this.name})?`,
      'Delete Meeting'
    );
  }

  cancelMeeting() {
    this.cancelDialog('Cancel Meeting');
  }

  confirmationDialog(question: string, key: string): void {
    if (!this.currentUser) return;

    const dialogRef = this.dialog.open(ConfirmationModalComponent, {
      data: { question: question, key: key },
      panelClass: 'confirmation-modal',
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        if (!this.currentUser) return;
        if (result) {
          this.meetingService
            .deleteMeeting(this.meeting.Id, this.currentUser.Id)
            .pipe(take(1))
            .subscribe({
              next: () => {
                this.deleted.emit(this.meeting);
                this.toastr.info('The Meeting is Deleted');
              },
              error: (err: HttpErrorResponse) => {
                const errorMessage =
                  err?.error?.ResponseMessage ||
                  'An error occurred. Kindly try again later';
                this.toastr.error(errorMessage, 'Oops!');
              },
            });
        }
      });
  }

  cancelDialog(key: string): void {
    if (!this.currentUser) return;
    const dialogRef = this.dialog.open(CancelMeetingComponent, {
      data: { key: key },
      panelClass: 'confirmation-modal',
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        if (result) {
          this.meetingService
            .cancelMeeting(
              this.meeting.Id,
              this.currentUser?.Id!,
              result?.message
            )
            .pipe(take(1))
            .subscribe({
              next: () => {
                this.canceled.emit(this.meeting);
                this.toastr.info('The Meeting is Canceled');
              },
              error: (err: HttpErrorResponse) => {
                const errorMessage =
                  err?.error?.ResponseMessage ||
                  'An error occurred. Kindly try again later';
                this.toastr.error(errorMessage, 'Oops!');
              },
            });
        }
      });
  }

  joinMeeting() {
    let link = '';
    if ('ExternalMeeting' in this.meeting) {
      link = this.meeting.ExternalMeeting.MeetingLink ?? '';
    } else {
      link = this.meeting.MeetingLink ?? '';
    }
    window.open(link, '_blank');
  }

  gotoAgenda(): void {
    if ('ExternalMeeting' in this.meeting) {
      return;
    }

    this.router.navigate(
      ['/suite/pkg/calendar/meeting-agenda', this.meeting.MeetingId],
      {
        queryParams: {
          meetingId: this.meeting.Id,
          subsequentMeetingId: this.meeting.SubsequentMeetingDates?.at(0)?.Id,
        },
      }
    );
  }

  openMeetingDetails(event: any) {
    const meeting = {
      id: event.Id,
      start: new Date(event.StartDate),
      end: event.EndTime,
      title: event.Name || 'N/A',
      isClickable: true,
      type: 'meeting',
      isDisabled: false,
      draggable: false,
      resizable: {
        beforeStart: true,
        afterEnd: true,
      },
      meta: {
        ...event,
        subtitle: `${event.MeetingId} - ${event.MeetingDuration}`,
      },
    };
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '350px';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '500px';
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = {
      event: meeting,
      userID: this.currentUser?.Id,
      user: this.currentUser,
    };
    this.dialog.open(MeetingDetailsComponent, dialogConfig);
  }

  trackByIndex(index: number) {
    return index;
  }
}
