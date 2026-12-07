import { Component, Input, OnInit, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAllUserContacts } from '@store/user-contact.store';
import moment from 'moment';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { Call } from 'src/app/suite/features/shared/models/telephony';
import * as CallStore from '@store/call.store';
import { Contact } from 'src/app/suite/features/shared/models/contact';

@Component({
  selector: 'app-call-history',
  templateUrl: './call-history.component.html',
  styleUrls: ['./call-history.component.scss'],
})
export class CallHistoryComponent implements OnInit {
  @Input() contact!: Contact;
  public callGroup: Record<number, Call[]> = {};
  public callGroupKeys: number[] = [];
  private selectedPhoneNumberId: string | undefined;

  constructor(private readonly store: Store) {
    this.store.select(selectAllUserContacts).subscribe((contacts) => {
      const contact = contacts.at(0);
      if (contact && this.selectedPhoneNumberId !== contact?.PhoneNumberId) {
        this.getCalls(contact.PhoneNumberId);
      }
    });
  }

  ngOnInit(): void {
    this.store
      .select(
        CallStore.selectCallsToPhoneNumberGroupByDate(this.contact.PhoneNumber)
      )
      .subscribe((group) => {
        console.log(group);
        this.callGroupKeys = Object.keys(group)
          .map((d) => Number(d))
          .sort((a, b) => b - a);
        this.callGroup = group;
      });
  }

  getCalls(id: string) {
    this.selectedPhoneNumberId = id;

    const startDate = moment()
      .startOf('day')
      .subtract(3, 'months')
      .format(ISO_DATETIME_FORMAT);
    const endDate = moment().endOf('day').format(ISO_DATETIME_FORMAT);

    this.store.dispatch(
      CallStore.fetchCalls({
        request: { endDate, startDate, phoneNumberId: id },
      })
    );
  }
}
