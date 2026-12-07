import {
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationModalComponent } from '../../modals/confirmation-modal/confirmation-modal.component';
import {
  AcceptOrRejectNewProposedDateOrTimeRequest,
  IMeeting,
  ProposedDateDetail,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { Store } from '@ngrx/store';
import * as MeetingStore from '@store/meeting.store';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil } from 'rxjs';
import { selectTeamMemberByEmail } from '@store/team-member.store';
import { selectCurrentUserCompany } from '@store/auth.store';

@Component({
  selector: 'app-proposal-actions',
  standalone: true,
  imports: [CommonModule, SharedAvatarModule, MatProgressSpinnerModule],
  templateUrl: './proposal-actions.component.html',
  styleUrls: ['./proposal-actions.component.scss'],
})
export class ProposalActionsComponent implements OnInit, OnDestroy {
  @Input() isFullscreen = true;
  @Input({ required: true }) meeting!: IMeeting | any;
  @ViewChild('proposalActionTemplate', { static: true })
  proposalActionTemplate!: TemplateRef<ElementRef>;

  public subdomain = '';
  public userId = '';
  public proposer?: TeamMemberModel;
  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public processing = false;
  public unsubscriber$ = new Subject<void>();

  constructor(
    private readonly dialog: MatDialog,
    private readonly meetingService: MeetingService,
    private readonly store: Store,
    private readonly toastr: ToastrService,
    private readonly viewContainer: ViewContainerRef
  ) {}

  ngOnInit(): void {
    this.viewContainer.createEmbeddedView(this.proposalActionTemplate);
    this.viewContainer.element.nativeElement.remove();

    this.store
      .select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscriber$))
      .subscribe((company) => {
        if (company) {
          this.subdomain = company.tenant.Subdomain;
          this.userId = company.UserId;
        }
      });

    if (this.proposal) {
      this.store
        .select(selectTeamMemberByEmail(this.proposal.ProposedByEmail))
        .pipe(takeUntil(this.unsubscriber$))
        .subscribe((member) => {
          this.proposer = member;
        });
    }
  }

  ngOnDestroy(): void {
    this.unsubscriber$.next();
    this.unsubscriber$.complete();
  }

  get isOwner() {
    return this.meeting.CreatedBy === this.userId;
  }

  get proposal(): ProposedDateDetail | undefined | null {
    return this.meeting.ProposedDateDetail;
  }

  get proposerName() {
    if (!this.proposer) return '';

    return `${this.proposer.FirstName ?? ''} ${
      this.proposer.LastName ?? ''
    }`.trim();
  }

  confirm(question: string, key: string) {
    return this.dialog.open(ConfirmationModalComponent, {
      data: { question: question, key: key },
      panelClass: 'confirmation-modal',
    });
  }

  acceptProposal(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    this.confirm(
      'Accepting this proposal will change the existing date and time',
      'Accept'
    )
      .afterClosed()
      .subscribe((response) => {
        if (response) {
          this.processing = true;
          this.acceptOrRejectProposedNewDateAndTime();
        }
      });
  }

  rejectProposal(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    this.confirm(
      'Rejecting this proposal will keep the existing date and time',
      'Reject'
    )
      .afterClosed()
      .subscribe((response) => {
        if (response) {
          this.processing = true;
          this.acceptOrRejectProposedNewDateAndTime(false);
        }
      });
  }

  acceptOrRejectProposedNewDateAndTime(Accepted = true) {
    if (!this.proposal) return;
    const payload: AcceptOrRejectNewProposedDateOrTimeRequest = {
      NewProposedEndDateAndTime: this.proposal.NewProposedEndDateAndTime,
      NewProposedStartDateAndTime: this.proposal.NewProposedStartDateAndTime,
      MeetingId: this.proposal.MeetingId,
      RequesterEmail: this.proposal.ProposedByEmail,
      Reason: this.proposal.Reason,
      Accepted,
      Subdomain: this.subdomain,
      UserId: this.userId,
    };

    this.meetingService.AcceptOrRejectNewProposedDateOrTime(payload).subscribe({
      next: (res: any) => {
        let changes: Partial<IMeeting> = { ProposedDateDetail: undefined };
        this.processing = false;

        if (Accepted) {
          changes = {
            ...changes,
            StartDate: this.proposal?.NewProposedStartDateAndTime,
            EndDate: this.proposal?.NewProposedEndDateAndTime,
            EndTime: this.proposal?.NewProposedEndDateAndTime,
          };
        }
        this.store.dispatch(
          MeetingStore.updateMeeting({
            update: {
              id: this.meeting.Id,
              changes,
            },
          })
        );
      },
      error: (err) => {
        this.processing = false;
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }
}
