import {
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  Signal,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, combineLatest, Subject, take, takeUntil } from 'rxjs';
import * as TeamMemberStore from '@store/team-member.store';
import { NavTabModule } from '../nav-tab/nav-tab.module';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { removeFromSidebar } from '@store/chat-sidebar.store';
import {
  selectAllWikiTeamMembers,
  selectWikiTeamMemberFilter,
  selectWikiTeamMemberHasMore,
  selectWikiTeamMemberLoading,
} from '@store/wiki-team-member/wiki-team-member.selector';
import {
  clearWikiTeamMembers,
  fetchWikiTeamMember,
  toggleWikiTeamMembersLoading,
  updateWikiTeamMembersAccess,
} from '@store/wiki-team-member/wiki-team-member.actions';
import {
  WikiAccessFilter,
  WikiAllAccessFilter,
  WikiMemberAccessStatus,
  WikiTeamMember,
} from 'src/app/suite/features/shared/models/wiki';
import { SharedChatModule } from '../../../../../../../shared/components/chat/shared-chat.module';
import { environment } from 'src/environments/environments';
import { TeamMemberComponent } from '../team-member/team-member.component';
import { ScrollManager } from 'src/app/suite/features/shared/models/scroll/scroll-manager';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { selectCurrentUser } from '@store/auth.store';

@Component({
  selector: 'app-roles-access',
  templateUrl: './roles-access.component.html',
  styleUrls: ['./roles-access.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [
    NavTabModule,
    FormElementsModule,
    AvatarModule,
    NgFor,
    NgIf,
    TitleCasePipe,
    SharedChatModule,
    TeamMemberComponent,
  ],
})
export class RolesAccessComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @ViewChild('scrollContainer', { static: true })
  scrollContainer!: ElementRef<HTMLElement>;
  memberDB: WikiTeamMember[] = [];
  unsubscriber = new Subject<void>();
  navItems = [
    { name: 'all', mode: WikiAllAccessFilter.All },
    { name: 'access', mode: WikiMemberAccessStatus.Access },
    { name: 'no access', mode: WikiMemberAccessStatus.NoAccess },
  ];
  selectedMembers: string[] = [];
  search$ = new BehaviorSubject('');
  selectedFilter?: WikiAccessFilter;
  page = 0;
  pageSize = 30;
  page$ = new Subject<number>();
  filter$ = new Subject<WikiAccessFilter>();
  imageAssets = environment.assetsImagesBaseUrl;
  loading = false;
  scrollManager = new ScrollManager();
  hasMoreMembers = false;
  WikiMemberAccessStatus = WikiMemberAccessStatus;

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.store.dispatch(toggleWikiTeamMembersLoading({ loading: false }));
    combineLatest([
      this.search$,
      this.store.select(selectAllWikiTeamMembers),
    ]).subscribe(([search, members]) => {
      this.memberDB = members.filter((member) => {
        const index = `${member.FirstName ?? ''}${member.LastName ?? ''}${
          member.Email ?? ''
        }`.toLowerCase();
        return index.includes(search.toLowerCase());
      });
    });

    combineLatest([this.page$, this.filter$])
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(([page, filter]) => {
        this.store.dispatch(
          fetchWikiTeamMember({ filter, page, pageSize: this.pageSize })
        );
        this.selectedFilter = filter;
      });

    this.store
      .select(selectWikiTeamMemberFilter)
      .pipe(take(1))
      .subscribe((filter) => {
        this.page = 1;
        this.page$.next(this.page);
        this.filter$.next(filter);
        this.selectedFilter = filter;
      });

    this.store
      .select(selectWikiTeamMemberHasMore)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((more) => {
        this.hasMoreMembers = more;
      });

    this.store
      .select(selectWikiTeamMemberLoading)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((loading) => {
        this.loading = loading;
      });

    this.store.dispatch(TeamMemberStore.fetchTeamMembers({}));
    this.scrollManager
      .onScrollToBottom(this.scrollContainer.nativeElement)
      .subscribe((isBottom) => {
        if (isBottom && this.hasMoreMembers) this.page$.next(++this.page);
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get title() {
    return 'Wiki Access';
  }

  get subtitle() {
    return 'Share your project collaborate with your team';
  }

  get members() {
    return this.memberDB;
  }

  get isAllSelected() {
    return (
      this.selectedMembers.length !== 0 &&
      this.selectedMembers.length === this.memberDB.length
    );
  }

  get hasSelections() {
    return this.selectedMembers.length !== 0;
  }

  get hasMembers() {
    return this.memberDB.length > 0;
  }

  getMemberProfile(member: WikiTeamMember) {
    return {
      username: `${member.FirstName} ${member.LastName}`,
      profilePictureUrl: '', //member.ProfilePictureUrl,
    };
  }

  isMemberSelected(member: WikiTeamMember) {
    return this.selectedMembers.includes(member.UserId);
  }

  toggleSelectAllMember() {
    if (this.isAllSelected) {
      this.selectedMembers = [];
    } else {
      this.selectedMembers = this.memberDB.map((d) => d.UserId);
    }
  }

  onSelectMember(member: WikiTeamMember) {
    const index = this.selectedMembers.findIndex((d) => d === member.UserId);
    if (index !== -1) {
      this.selectedMembers.splice(index, 1);
      return;
    }
    this.selectedMembers.push(member.UserId);
  }

  cancel() {
    this.selectedMembers = [];
    this.store.dispatch(removeFromSidebar({ id: 'ai-wiki' }));
  }

  save() {
    this.selectedMembers = [];
    this.store.dispatch(removeFromSidebar({ id: 'ai-wiki' }));
  }

  search(term: string) {
    this.search$.next(term);
  }

  selectFilter(mode: WikiAccessFilter) {
    if (this.loading) return;
    this.store.dispatch(clearWikiTeamMembers());
    this.filter$.next(mode);
  }

  trackById(index: number, { Id }: WikiTeamMember) {
    return Id;
  }

  updateAccessStatus(status: WikiMemberAccessStatus) {
    this.store.dispatch(
      updateWikiTeamMembersAccess({
        request: {
          AccessUpdates: this.selectedMembers.map((d) => ({
            AccessStatus: status,
            UserId: d,
          })),
        },
      })
    );
  }
}
