import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Signal,
  ViewChild,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSelect } from '@angular/material/select';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import * as CampaignStore from '@store/campaign.store';
import * as ContactGroupStore from '@store/contact-group.store';
import {
  fetchUserContacts,
  selectAllUserContacts,
} from '@store/user-contact.store';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import {
  Campaign,
  ContactGroup,
  CreateCampaignRequest,
  UpdateCampaignRequest,
  UserContact,
} from 'src/app/suite/features/shared/models/contact';
import { CampaignExpectedOutcome } from 'src/app/suite/features/shared/models/contact/contact.enums';
import { IExternalMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { ScrollManager } from 'src/app/suite/features/shared/models/scroll/scroll-manager';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';

@Component({
  selector: 'app-outbound-call-form',
  templateUrl: './outbound-call-form.component.html',
  styleUrls: ['./outbound-call-form.component.scss'],
})
export class OutboundCallFormComponent
  implements OnInit, OnDestroy, AfterViewInit
{
  @Input() campaign?: Campaign;
  @Output() goBack = new EventEmitter<void>();
  @ViewChild('contactGroupSelect') contactGroupSelect!: MatSelect;
  public contacts: Signal<UserContact[]>;
  public contactGroups: Signal<ContactGroup[]>;
  public outboundForm = new FormGroup({
    groupId: new FormControl('', [Validators.required]),
    phoneNumber: new FormControl('', [Validators.required]),
    outcome: new FormControl<number | null>(null, [Validators.required]),
    externalMeetingId: new FormControl('', [Validators.required]),
  });

  public outcomes = [
    {
      title: 'Book an Online Meeting',
      value: CampaignExpectedOutcome.BookOnlineMeeting,
    },
    {
      title: 'Book In person meeting',
      value: CampaignExpectedOutcome.BookInPersonMeeting,
    },
    {
      title: 'General Awareness',
      value: CampaignExpectedOutcome.GeneralAwareness,
    },
  ];

  public processing = false;
  public externalMeetings: IExternalMeeting[] = [];
  public filteredExternalMeetings: IExternalMeeting[] = [];
  public CampaignExpectedOutcome = CampaignExpectedOutcome;
  public get btnText() {
    return this.campaign ? 'Save Outbound' : 'Start Outbound';
  }

  private contactGroupPage = 1;
  private currentUser: Signal<UserModel | null | undefined>;
  private readonly scrollManager = new ScrollManager();
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private readonly actions: Actions,
    private readonly meetingService: MeetingService,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {
    this.contacts = this.store.selectSignal(selectAllUserContacts);
    this.contactGroups = this.store.selectSignal(
      ContactGroupStore.selectAllContactGroups
    );
    this.store.dispatch(
      ContactGroupStore.fetchUserContactGroups({
        page: this.contactGroupPage,
        pageSize: 100,
      })
    );
    this.currentUser = this.store.selectSignal(selectCurrentUser);
    this.store.dispatch(fetchUserContacts({ userId: this.currentUser()?.Id! }));
    this.loadExternalMeetings();
  }

  ngOnInit(): void {
    this.actions
      .pipe(ofType(CampaignStore.createCampaign, CampaignStore.updateCampaign))
      .subscribe(() => {
        this.processing = true;
      });

    this.actions
      .pipe(
        ofType(
          CampaignStore.createCampaignSuccess,
          CampaignStore.updateCampaignSuccess
        )
      )
      .subscribe(() => {
        this.processing = false;
        this.goBack.emit();
      });

    this.actions
      .pipe(
        ofType(
          CampaignStore.createCampaignFailure,
          CampaignStore.updateCampaignFailure
        )
      )
      .subscribe(() => {
        this.processing = false;
      });

    this.store.select(CampaignStore.selectCampaignError).subscribe((error) => {
      if (error) {
        this.toast.error(error);
        this.store.dispatch(CampaignStore.clearCampaignError());
      }
    });

    this.outboundForm.controls.outcome.valueChanges
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((outcome) => {
        this.filterExternalMeetings();
      });

    if (this.campaign) {
      const outcome = this.campaign.ExpectedOutcome as any;

      this.outboundForm.patchValue(
        {
          externalMeetingId: this.campaign.ExternalMeetingId || '',
          groupId: this.campaign.GroupId,
          outcome: Number(CampaignExpectedOutcome[outcome]),
          phoneNumber: this.campaign.PhoneNumber,
        },
        { emitEvent: false }
      );
      // this.outboundForm.controls.externalMeetingId.patchValue(
      //   this.campaign.ExternalMeetingId || ''
      // );
    }
  }

  ngAfterViewInit(): void {
    let scrollUnsubscribe = new Subject<void>();

    this.contactGroupSelect.openedChange
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((opened) => {
        scrollUnsubscribe.next();
        scrollUnsubscribe.complete();
        scrollUnsubscribe = new Subject<void>();
        if (opened) {
          this.scrollManager
            .onScrollToBottom(this.contactGroupSelect.panel.nativeElement)
            .pipe(takeUntil(scrollUnsubscribe))
            .subscribe((isBottom) => {
              if (isBottom) {
                this.store.dispatch(
                  ContactGroupStore.fetchUserContactGroups({
                    page: ++this.contactGroupPage,
                    pageSize: 100,
                  })
                );
              }
            });
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  onGoBack() {
    this.goBack.emit();
  }

  save() {
    if (this.processing) return;
    if (this.outboundForm.invalid) {
      this.outboundForm.markAllAsTouched();
      return;
    }

    if (this.campaign) {
      this.update();
      return;
    }
    this.create();
  }

  create() {
    const request: CreateCampaignRequest = {
      ExpectedOutcome: this.outboundForm.value.outcome!,
      GroupId: this.outboundForm.value.groupId!,
      PhoneNumber: this.outboundForm.value.phoneNumber!,
      UserId: this.currentUser()?.Id!,
      ExternalMeetingId: this.outboundForm.value.externalMeetingId!,
    };
    this.store.dispatch(CampaignStore.createCampaign({ request }));
  }

  update() {
    if (!this.campaign || this.processing) return;

    const request: UpdateCampaignRequest = {
      ExpectedOutcome: this.outboundForm.value.outcome!,
      GroupId: this.outboundForm.value.groupId!,
      PhoneNumber: this.outboundForm.value.phoneNumber!,
      UserId: this.currentUser()?.Id!,
      ExternalMeetingId: this.outboundForm.value.externalMeetingId!,
      Id: this.campaign.Id,
      Status: this.campaign.Status,
    };
    this.store.dispatch(CampaignStore.updateCampaign({ request }));
  }

  loadExternalMeetings() {
    this.meetingService.getExternalMeeting().subscribe({
      next: (response) => {
        this.externalMeetings = response.Data?.ExternalMeetings || [];
        this.filterExternalMeetings();
      },
      error: (error) => {
        this.toast.error(httpErrorMessage(error));
      },
    });
  }

  searchExternalMeetings(term: string) {
    this.filteredExternalMeetings = this.externalMeetings.filter((meeting) =>
      meeting.MeetingName.toLowerCase().includes(term.toLowerCase())
    );
  }

  filterExternalMeetings() {
    const outcome = this.outboundForm.controls.outcome.value;

    this.outboundForm.controls.externalMeetingId.setValidators([
      Validators.required,
    ]);

    switch (outcome) {
      case CampaignExpectedOutcome.BookOnlineMeeting:
        this.filteredExternalMeetings = this.externalMeetings.filter(
          (meeting) => meeting.Location.toLowerCase() === 'online'
        );
        break;
      case CampaignExpectedOutcome.BookInPersonMeeting:
        this.filteredExternalMeetings = this.externalMeetings.filter(
          (meeting) => meeting.Location.toLowerCase() !== 'online'
        );
        break;
      case CampaignExpectedOutcome.GeneralAwareness:
        this.filteredExternalMeetings = [];
        this.outboundForm.patchValue({
          externalMeetingId: '',
        });
        this.outboundForm.controls.externalMeetingId.clearValidators();
        break;
    }

    const id = this.outboundForm.controls.externalMeetingId.value;
    const meeting = this.filteredExternalMeetings.find((d) => d.Id === id);
    if (!meeting) this.outboundForm.controls.externalMeetingId.patchValue('');
    this.outboundForm.controls.externalMeetingId.updateValueAndValidity();
  }

  compare(a: string, b: string) {
    console.log(a, '===', b);
    return a === b;
  }
}
