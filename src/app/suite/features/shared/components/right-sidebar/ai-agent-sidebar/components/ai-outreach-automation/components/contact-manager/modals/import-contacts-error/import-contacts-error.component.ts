import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Contact } from 'src/app/suite/features/shared/models/contact';

@Component({
  selector: 'app-import-contacts-error',
  templateUrl: './import-contacts-error.component.html',
  styleUrls: ['./import-contacts-error.component.scss'],
})
export class ImportContactsErrorComponent implements OnInit {
  public contacts: Partial<Contact>[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { contacts: Partial<Contact>[] }
  ) {}

  ngOnInit(): void {
    this.contacts = this.data.contacts;
  }
}
