import {
  AfterContentInit,
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  Signal,
  ViewChild,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Store } from '@ngrx/store';
import { selectAllUserContacts } from '@store/user-contact.store';
import {
  Contact,
  PhoneNumber,
  UserContact,
} from 'src/app/suite/features/shared/models/contact';
import { CallData } from 'src/app/suite/features/shared/models/telephony';
import { CallStatus } from 'src/app/suite/features/shared/models/telephony/call.enums';
import { PhoneHubSessionService } from 'src/app/suite/features/shared/services/phone-hub-session.service';

enum DialPadViews {
  Main,
  NoPhoneNumber,
}

@Component({
  selector: 'app-dial-pad',
  templateUrl: './dial-pad.component.html',
  styleUrls: ['./dial-pad.component.scss'],
})
export class DialPadComponent implements OnInit, AfterViewInit {
  @Input() callData: CallData | null = null;
  @Output() call = new EventEmitter<CallData>();
  @Output() goBack = new EventEmitter<void>();
  // @ViewChild('screen', { static: true }) screen!: ElementRef<HTMLInputElement>;
  public selectedPhoneNo?: PhoneNumber;
  public contacts: Signal<UserContact[]>;
  public padItems = [
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7',
    '8',
    '9',
    '+',
    '0',
    '#',
  ];
  // public screenText = '';
  public view = DialPadViews.Main;
  public DialPadViews = DialPadViews;
  public dialForm = new FormGroup({ phoneNumber: new FormControl() });
  public dialInptId = `tel-${Date.now()}${Math.round(Math.random() * 1e5)}`;
  public screen!: HTMLInputElement;

  constructor(
    private readonly renderer: Renderer2,
    private readonly store: Store,
    private readonly sessionService: PhoneHubSessionService
  ) {
    this.contacts = store.selectSignal(selectAllUserContacts);
    this.selectedPhoneNo = this.contacts().at(0)?.PhoneNumber;

    effect(() => {
      const contacts = this.contacts();

      this.view = DialPadViews.Main;
      if (contacts.length === 0) {
        this.view = DialPadViews.NoPhoneNumber;
      }
    });
  }

  ngOnInit() {
    if (this.callData) {
      // this.screenText = this.callData.ToPhoneNumber;
      this.dialForm.patchValue({ phoneNumber: this.callData.ToPhoneNumber });
      this.selectedPhoneNo = this.contacts()?.find(
        (contact) => contact.PhoneNumberId === this.callData?.FromPhoneNumberId
      )?.PhoneNumber;
    }
  }

  ngAfterViewInit(): void {
    this.screen = document.querySelector(`#${this.dialInptId}`)!;
  }

  onPressDial(value: string) {
    if (this.screen) this.screen.focus({ preventScroll: true });
    const values = this.dialForm.value.phoneNumber;
    this.dialForm.patchValue({ phoneNumber: `${values ?? ''}${value}` });
  }

  onGoBack() {
    this.goBack.emit();
  }

  onCall() {
    const phoneNumber = this.dialForm.value.phoneNumber;
    if (!phoneNumber || !this.selectedPhoneNo) return;
    // this.call.emit({
    //   ToPhoneNumber: this.screenText,
    //   FromPhoneNumberId: this.selectedPhoneNo?.Id!,
    //   UserDisplayName: this.screenText,
    // });

    this.sessionService.startSession({
      direction: 'outgoing',
      from: this.selectedPhoneNo?.Id,
      meta: null,
      to: phoneNumber,
      status: CallStatus.Initiated,
    });
  }

  compare(a: PhoneNumber, b: PhoneNumber) {
    return a.Id === b.Id;
  }

  setView(view: DialPadViews) {
    this.view = view;
  }

  backToMain() {
    this.setView(DialPadViews.Main);
  }
}
