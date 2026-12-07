import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  Signal,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ALPABETS } from 'src/app/suite/features/shared/constants/character';
import { Store } from '@ngrx/store';
import * as ContactStores from '@store/contact.store';
import {
  Contact,
  ContactKeys,
} from 'src/app/suite/features/shared/models/contact';
import { BehaviorSubject, combineLatest, Subject, takeUntil } from 'rxjs';
import { ScrollManager } from 'src/app/suite/features/shared/models/scroll/scroll-manager';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { selectCurrentUser } from '@store/auth.store';
import { selectTotalContactGroups } from '@store/contact-group.store';

enum ContactTabs {
  Contacts,
  Campaigns,
}

enum ContactFilters {
  New,
  Used,
}

enum ContactViews {
  Main,
  Create,
  Import,
  Select,
  Details,
  Chat,
  Phone,
}

enum MenuPaneViews {
  Search,
}

@Component({
  selector: 'app-contact-manager',
  templateUrl: './contact-manager.component.html',
  styleUrls: ['./contact-manager.component.scss'],
})
export class ContactManagerComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @Output() goBack = new EventEmitter<void>();
  @ViewChild('contactContainer', { static: false })
  contactContainer!: ElementRef<HTMLDivElement>;

  public groupedContacts: { [x: string]: Contact[] } = {};
  public letters = ALPABETS;
  public selectedFilter = ContactFilters.New;
  public tab: ContactTabs = ContactTabs.Contacts;
  public ContactTabs = ContactTabs;
  public ContctFilters = ContactFilters;
  public ContactViews = ContactViews;
  public MenuPaneViews = MenuPaneViews;
  public menuView: MenuPaneViews | null = null;
  public view = ContactViews.Main;
  public selectedContact?: Contact | null;
  public totalContacts = 0;
  public totalContactGroups: Signal<number>;
  public search$ = new BehaviorSubject('');
  public filter$ = new BehaviorSubject<ContactKeys[]>([]);
  public scrollManager = new ScrollManager();
  public page = 1;
  public pageSize = 100;
  public selectedUserIds: string[] = [];
  public currentUser: Signal<UserModel | null | undefined>;
  public unsubscriber = new Subject<void>();

  constructor(
    private readonly dialog: MatDialog,
    private readonly store: Store
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
    this.totalContactGroups = this.store.selectSignal(selectTotalContactGroups);
  }

  ngOnInit(): void {
    // this.store
    //   .select(ContactStores.selectContactsGroupedAphabetically)
    //   .pipe(takeUntil(this.unsubscriber))
    //   .subscribe((contacts) => {
    //     this.groupedContacts = contacts;
    //   });

    combineLatest([
      this.search$,
      this.filter$,
      this.store.select(ContactStores.selectContactsGroupedAphabetically),
    ])
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(([search, filters, contacts]) => {
        if (this.tab !== ContactTabs.Contacts) return;
        this.groupedContacts = {};
        for (const [key, value] of Object.entries(contacts)) {
          const filtered = value.filter(
            (contact) =>
              !search ||
              filters.some((field: ContactKeys) =>
                `${contact[field]}`.toLowerCase().includes(search.toLowerCase())
              )
          );

          if (filtered.length) {
            this.groupedContacts[key] = filtered;
          }
        }
      });

    this.store
      .select(ContactStores.selectTotalContacts)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((total) => (this.totalContacts = total));
    // this.store.dispatch(ContactStores.fetchUserContacts());

    this.store
      .select(ContactStores.selectContactUserIds)
      .subscribe((userIds) => {
        let ids = [this.currentUser()?.Id ?? ''];

        const isAdmin = this.currentUser()
          ?.Role.toLowerCase()
          .includes('admin');

        if (isAdmin) {
          ids = [...userIds];
        }
        this.selectedUserIds = ids;
        this.getContacts();
      });
  }

  ngAfterViewInit(): void {
    this.scrollManager
      .onScrollToBottom(this.contactContainer.nativeElement)
      .subscribe((isBottom) => {
        if (isBottom) {
          this.getContacts(++this.page);
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get isAdmin() {
    const role = (this.currentUser()?.Role ?? '').toLowerCase();
    return role === 'super admin' || role === 'admin';
  }

  onGoBack() {
    this.goBack.emit();
  }

  scrollIntoView(target: string) {
    document
      .querySelector(target)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  setTab(view: ContactTabs) {
    this.tab = view;
  }

  setView(view: ContactViews) {
    this.view = view;
  }

  filterBy(filter: ContactFilters) {
    this.selectedFilter = filter;
    this.setTab(ContactTabs.Contacts);
  }

  backToMain() {
    this.selectedContact = null;
    this.setView(ContactViews.Main);
  }

  viewContact(contact: Contact) {
    this.selectedContact = contact;
    this.setView(ContactViews.Details);
  }

  viewContactSms(contact: Contact) {
    this.selectedContact = contact;
    this.setView(ContactViews.Chat);
  }

  makeCall(contact: Contact) {
    this.selectedContact = contact;
    this.setView(ContactViews.Phone);
  }

  trackByValue(index: number, char: string) {
    return char;
  }

  trackById(index: number, { Id }: Contact) {
    return Id;
  }

  onSelectCreateContact(option: 'add' | 'import') {
    switch (option) {
      case 'add':
        this.setView(ContactViews.Create);
        break;
      case 'import':
        this.setView(ContactViews.Import);
        break;
    }
  }

  setMenuView(view: MenuPaneViews) {
    this.menuView = view;
  }

  toggleMenu(view: MenuPaneViews) {
    if (this.menuView === view) {
      this.menuView = null;
      return;
    }

    this.setMenuView(view);
  }

  contactSectionChanged(section: string) {
    const char = section?.split('--')[1];
    this.scrollIntoView(`#ai-contact-letter--${char}`);
  }

  filter(filters: ContactKeys[]) {
    this.filter$.next(filters);
  }

  search(term: string) {
    this.search$.next(term);
  }

  getContacts(page = 1) {
    this.store.dispatch(
      ContactStores.fetchAllContacts({
        page,
        pageSize: this.pageSize,
        userIds: this.selectedUserIds,
      })
    );
  }
}
