import { Component, EventEmitter, Input, Output, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { fetchUserContacts } from '@store/user-contact.store';
import { Contact } from 'src/app/suite/features/shared/models/contact';
import {
  CallData,
  CallSession,
} from 'src/app/suite/features/shared/models/telephony';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { PhoneHubSessionService } from 'src/app/suite/features/shared/services/phone-hub-session.service';

enum AiPhoneViews {
  Main,
  Outgoing,
  Incoming,
}

@Component({
  selector: 'app-ai-phone',
  templateUrl: './ai-phone.component.html',
  styleUrls: ['./ai-phone.component.scss'],
})
export class AiPhoneComponent {
  @Output() goBack = new EventEmitter<void>();
  @Input() public view = AiPhoneViews.Main;
  @Input() public contact?: Contact;
  public AiPhoneViews = AiPhoneViews;
  public currentUser: Signal<UserModel | null | undefined>;
  public callData: CallData | null = null;
  public session?: CallSession | null;

  constructor(
    private readonly sessionService: PhoneHubSessionService,
    private readonly store: Store
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  ngOnInit() {
    this.store.dispatch(fetchUserContacts({ userId: this.currentUser()?.Id! }));
    if (this.contact) {
      this.callData = {
        FromPhoneNumberId: '',
        ToPhoneNumber: this.contact.PhoneNumber,
        UserDisplayName: this.contact.Name,
      };
    }

    this.sessionService.session.subscribe((session) => {
      this.session = session;
      // if (session) {
      //   if (session.incoming) {
      //     this.setView(AiPhoneViews.Incoming);
      //   }
      // }
    });
  }

  setView(view: AiPhoneViews) {
    this.view = view;
  }

  onGoBack() {
    this.callData = null;
    this.goBack.emit();
  }

  backToMain() {
    this.setView(AiPhoneViews.Main);
  }

  initiateCall(data: CallData) {
    this.callData = data;
    this.setView(AiPhoneViews.Outgoing);
  }

  onEndCall() {
    this.setView(AiPhoneViews.Main);
  }
}
