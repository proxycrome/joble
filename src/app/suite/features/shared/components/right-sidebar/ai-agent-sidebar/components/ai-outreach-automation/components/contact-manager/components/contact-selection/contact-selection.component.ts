import { Component, EventEmitter, Output, Signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ALPABETS } from 'src/app/suite/features/shared/constants/character';
import { CampaignFormComponent } from '../../modals/campaign-form/campaign-form.component';
import { Store } from '@ngrx/store';
import * as ContactStore from '@store/contact.store';
import { Contact } from 'src/app/suite/features/shared/models/contact';
import { BehaviorSubject, combineLatest, Subject, takeUntil } from 'rxjs';
import { ConfirmationModalComponent } from 'src/app/suite/features/product-packages/features/jobble-calendar/modals/confirmation-modal/confirmation-modal.component';
import { deleteContact } from '@store/contact.store';
import { Actions, ofType } from '@ngrx/effects';

@Component({
  selector: 'app-contact-selection',
  templateUrl: './contact-selection.component.html',
  styleUrls: ['./contact-selection.component.scss'],
})
export class ContactSelectionComponent {
  @Output() goBack = new EventEmitter<void>();

  public groupedContacts: {
    [x: string]: Contact[];
  } = {};
  public letters = ALPABETS;
  public selectedContacts = new Map<string, string>();
  public totalContacts: Signal<number>;
  public search$ = new BehaviorSubject<string>('');
  public unsubscriber = new Subject<void>();

  public processingDelete = false;
  public isSearchShown = false;

  constructor(
    private readonly actions$: Actions,
    private readonly dialog: MatDialog,
    private readonly store: Store
  ) {
    this.totalContacts = this.store.selectSignal(
      ContactStore.selectTotalContacts
    );
    // this.store
    //   .select(ContactStore.selectContactsGroupedAphabetically)
    //   .pipe(takeUntil(this.unsubscriber))
    //   .subscribe((contacts) => {
    //     this.groupedContacts = contacts;
    //   });

    combineLatest([
      this.search$,
      this.store.select(ContactStore.selectContactsGroupedAphabetically),
    ])
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(([search, contacts]) => {
        this.groupedContacts = {};
        for (const [key, value] of Object.entries(contacts)) {
          const filtered = value.filter((contact) =>
            contact.Name.toLowerCase().includes(search.toLowerCase())
          );

          if (filtered.length) {
            this.groupedContacts[key] = filtered;
          }
        }
      });

    this.actions$.pipe(ofType(ContactStore.deleteContact)).subscribe(() => {
      this.processingDelete = true;
    });

    this.actions$
      .pipe(
        ofType(
          ContactStore.deleteContactSuccess,
          ContactStore.deleteContactFailure
        )
      )
      .subscribe(() => {
        this.processingDelete = false;
      });
  }

  onGoBack() {
    this.goBack.emit();
  }

  toggleSelect({ Id }: Contact) {
    if (this.selectedContacts.has(Id)) {
      this.selectedContacts.delete(Id);
      return;
    }

    this.selectedContacts.set(Id, Id);
  }

  selectAll() {
    const contacts = Object.values(this.groupedContacts).flat(1);
    if (this.selectedContacts.size === contacts.length) {
      this.selectedContacts.clear();
      return;
    }

    contacts.forEach((contact) =>
      this.selectedContacts.set(contact.Id, contact.Id)
    );
  }

  onGroupContacts() {
    this.dialog
      .open(CampaignFormComponent, {
        width: '800px',
        data: { contactIds: [...this.selectedContacts.values()] },
      })
      .afterClosed()
      .subscribe((response: boolean) => {
        if (response) {
          this.goBack.emit();
        }
      });
  }

  trackByValue(index: number, value: string) {
    return value;
  }

  trackById(index: number, { Id }: Contact) {
    return Id;
  }

  confirm(question: string, key: string) {
    return this.dialog.open(ConfirmationModalComponent, {
      data: { question: question, key: key },
      panelClass: 'confirmation-modal',
    });
  }

  onDeleteContacts() {
    this.confirm(
      `Are you sure you want to delete ${this.selectedContacts.size} contacts?`,
      'Delete'
    )
      .afterClosed()
      .subscribe((response) => {
        if (response) {
          this.deleteContacts();
        }
      });
  }

  deleteContacts() {
    [...this.selectedContacts.values()].forEach((id) => {
      this.store.dispatch(deleteContact({ id }));
    });
    this.selectedContacts.clear();
  }

  search(term: string) {
    this.search$.next(term);
  }

  toggleSearch() {
    this.isSearchShown = !this.isSearchShown;
  }
}
