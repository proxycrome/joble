import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  Signal,
  SimpleChanges,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { addOrUpdateContacts, selectContactsByIds } from '@store/contact.store';
import {
  Contact,
  ContactGroup,
} from 'src/app/suite/features/shared/models/contact';

@Component({
  selector: 'app-contact-group',
  templateUrl: './contact-group.component.html',
  styleUrls: ['./contact-group.component.scss'],
})
export class ContactGroupComponent implements OnInit, OnChanges {
  @Input() group!: ContactGroup;
  @Output() viewContact = new EventEmitter<Contact>();
  @Output() viewContactSms = new EventEmitter<Contact>();
  @Output() makeCall = new EventEmitter<Contact>();

  public isCollapsed = true;
  public contacts!: Signal<Contact[]>;

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    this.store.dispatch(addOrUpdateContacts({ contacts: this.group.Contacts }));
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.contacts = this.store.selectSignal(
      selectContactsByIds(this.group.Contacts.map((d) => d.Id))
    );
  }

  trackContactById(index: number, { Id }: Contact) {
    return Id;
  }

  onViewContact(contact: Contact) {
    this.viewContact.emit(contact);
  }

  onViewContactSms(contact: Contact) {
    this.viewContactSms.emit(contact);
  }

  onMakeCall(contact: Contact) {
    this.makeCall.emit(contact);
  }
}
