import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContactGroupStore from '@store/contact-group.store';
import { combineLatest, Observable } from 'rxjs';
import {
  Contact,
  ContactGroup,
} from 'src/app/suite/features/shared/models/contact';

@Component({
  selector: 'app-campaigns',
  templateUrl: './campaigns.component.html',
  styleUrls: ['./campaigns.component.scss'],
})
export class CampaignsComponent implements OnInit {
  @Input() search$!: Observable<string>;
  @Output() viewContact = new EventEmitter<Contact>();
  @Output() viewContactSms = new EventEmitter<Contact>();
  @Output() makeCall = new EventEmitter<Contact>();
  public groups: ContactGroup[] = [];

  constructor(private readonly store: Store) {
    // this.store
    //   .select(ContactGroupStore.selectAllContactGroups)
    //   .subscribe((groups) => {
    //     this.groups = groups;
    //   });
    this.store.dispatch(
      ContactGroupStore.fetchUserContactGroups({ page: 1, pageSize: 100 })
    );
  }

  ngOnInit(): void {
    combineLatest([
      this.search$,
      this.store.select(ContactGroupStore.selectAllContactGroups),
    ]).subscribe(([search, groups]) => {
      this.groups = groups.filter((group) => {
        const term = search.toLowerCase();
        // const hasName = group.Name.toLowerCase().includes(term);
        // const filteredContacts = group.Contacts.filter((d) =>
        //   d.Name.toLowerCase().includes(term)
        // );
        // const filteredGroup: ContactGroup = {
        //   ...group,
        //   Contacts: filteredContacts,
        // };

        // if (hasName || filteredContacts.length) {
        //   this.groups.push(filteredGroup);
        // }

        return group.Name.toLowerCase().includes(term);
      });
    });
  }

  trackGroupById(index: number, { Id }: ContactGroup): string {
    return Id;
  }

  trackContactById(index: number, { Id }: Contact): string {
    return Id;
  }
}
