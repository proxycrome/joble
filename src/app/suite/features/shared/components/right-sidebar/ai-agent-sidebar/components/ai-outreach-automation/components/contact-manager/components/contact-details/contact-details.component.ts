import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectContactById } from '@store/contact.store';
import { Contact } from 'src/app/suite/features/shared/models/contact';

enum DetailViews {
  Main,
  Form,
  History,
  Chat,
  Phone
}

@Component({
  selector: 'app-contact-details',
  templateUrl: './contact-details.component.html',
  styleUrls: ['./contact-details.component.scss'],
})
export class ContactDetailsComponent implements OnInit {
  @Input() contact!: Contact;
  @Output() goBack = new EventEmitter<void>();

  public view = DetailViews.Main;
  public DetailViews = DetailViews;

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    this.store
      .select(selectContactById(this.contact.Id))
      .subscribe((contact) => {
        if (contact) this.contact = contact;
      });
  }

  onGoBack() {
    this.goBack.emit();
  }

  exit() {
    this.view = DetailViews.Main;
  }

  setView(view: DetailViews) {
    this.view = view;
  }
}
