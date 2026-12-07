import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  deleteCampaign,
  deleteCampaignFailure,
  deleteCampaignSuccess,
} from '@store/campaign.store';
import { ToastrService } from 'ngx-toastr';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { ConfirmationModalComponent } from 'src/app/suite/features/product-packages/features/jobble-calendar/modals/confirmation-modal/confirmation-modal.component';
import { Campaign } from 'src/app/suite/features/shared/models/contact';

@Component({
  selector: 'app-outbound-call-card',
  templateUrl: './outbound-call-card.component.html',
  styleUrls: ['./outbound-call-card.component.scss'],
})
export class OutboundCallCardComponent implements OnInit {
  @Input() campaign!: Campaign;
  @Output() edit = new EventEmitter<Campaign>();

  public processing = false;
  private unsubscribe$ = new Subject<void>();
  private actionDeleteCampaign$;
  private actionDeleteCampaignSuccess$;
  private actionDeleteCampaignFailure$;

  // TODO: Timezone Aware

  constructor(
    private readonly actions$: Actions,
    private readonly dialog: MatDialog,
    private readonly router: Router,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {
    this.actionDeleteCampaign$ = this.actions$.pipe(ofType(deleteCampaign));
    this.actionDeleteCampaignSuccess$ = this.actions$.pipe(
      ofType(deleteCampaignSuccess)
    );
    this.actionDeleteCampaignFailure$ = this.actions$.pipe(
      ofType(deleteCampaignFailure)
    );
  }

  ngOnInit(): void {
    this.actionDeleteCampaign$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(({ id }) => {
        if (this.campaign.Id === id) this.processing = true;
      });

    this.actionDeleteCampaignSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(({ id }) => {
        if (this.campaign.Id === id) {
          this.processing = false;
          this.toast.success('Campaign deleted successfully');
        }
      });

    this.actionDeleteCampaignFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(({ id }) => {
        if (this.campaign.Id === id) this.processing = false;
      });
  }

  confirm(buttonText: string, question: string) {
    return this.dialog
      .open(ConfirmationModalComponent, {
        maxWidth: `350px`,
        data: {
          key: buttonText,
          question,
        },
      })
      .afterClosed();
  }

  gotoHistory() {
    this.router.navigate([`suite/pkg/ai-agents/britney`], {
      queryParams: { tab: 2 },
    });
  }

  deleteCampaign() {
    this.confirm(
      'Delete',
      'All details will be lost and cannot be recovered'
    ).subscribe((canDelete) => {
      if (canDelete) {
        this.store.dispatch(deleteCampaign({ id: this.campaign.Id }));
      }
    });
  }

  onEdit() {
    this.edit.emit(this.campaign);
  }
}
