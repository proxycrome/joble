import { Component, EventEmitter, OnInit, Output, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { selectContactUserIds, setSelectedUserIds } from '@store/contact.store';
import {
  fetchTeamMembers,
  selectAllTeamMembers,
} from '@store/team-member.store';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';

@Component({
  selector: 'app-filter-contact-menu',
  templateUrl: './filter-contact-menu.component.html',
  styleUrls: ['./filter-contact-menu.component.scss'],
})
export class FilterContactMenuComponent implements OnInit {
  public members: TeamMemberModel[] = [];
  public search$ = new BehaviorSubject<string>('');
  public currentUser: Signal<UserModel | null | undefined>;
  public selectedUserIds: Signal<string[]>;

  constructor(private readonly store: Store) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
    this.selectedUserIds = this.store.selectSignal(selectContactUserIds);
  }

  ngOnInit(): void {
    combineLatest([
      this.search$,
      this.store.select(selectAllTeamMembers),
    ]).subscribe(([search, members]) => {
      this.members = members.filter((d) => {
        const index = `${d.FirstName} ${d.LastName}`.toLowerCase();
        return index.includes(search.toLowerCase());
      });
    });

    this.store.dispatch(fetchTeamMembers({}));
  }

  get isAdmin() {
    const role = (this.currentUser()?.Role ?? '').toLowerCase();
    return role === 'super admin' || role === 'admin';
  }

  search(term: string) {
    this.search$.next(term);
  }

  trackById(index: number, { Id }: TeamMemberModel) {
    return Id;
  }

  toggleUserSelect(member: TeamMemberModel) {
    const ids = [...this.selectedUserIds()];
    const index = ids.findIndex((d) => d === member.Id);
    if (index !== -1) {
      ids.splice(index, 1);
    } else {
      ids.push(member.Id);
    }
    this.store.dispatch(setSelectedUserIds({ userIds: ids }));
  }

  clearFilters(): void {
    this.store.dispatch(setSelectedUserIds({ userIds: [] }));
  }
}
