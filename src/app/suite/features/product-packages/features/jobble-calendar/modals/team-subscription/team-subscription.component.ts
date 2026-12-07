import {
  Component,
  ElementRef,
  Input,
  QueryList,
  ViewChildren,
} from '@angular/core';
import {
  BehaviorSubject,
  Subject,
  Subscription,
  combineLatest,
  map,
  takeUntil,
  take,
} from 'rxjs';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { TeamSubscriptionService } from 'src/app/suite/features/shared/services/team-subscription.service';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import {
  TeamMemberCalendarSubscription,
  TeamMemberCalendarSubscriptionFilters,
} from 'src/app/suite/features/shared/models/calendar';
import * as TeamMemberStore from '@store/team-member.store';
import * as TeamMemberCalendarSubscriptionStore from '@store/team-member-calendar-subscription.store';
import { ColorUtil } from 'src/app/utils/color.util';
import { Dictionary } from '@ngrx/entity';

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  photoURL: string;
  color: string;
  selected: boolean;
  avatarText: string;
}
@Component({
  selector: 'app-team-subscription',
  templateUrl: './team-subscription.component.html',
  styleUrls: ['./team-subscription.component.scss'],
})
export class TeamSubscriptionComponent {
  @Input() teamAside = false;
  private unsubscribe$: Subject<void> = new Subject();
  filter = [
    {
      id: TeamMemberCalendarSubscriptionFilters.All,
      value: TeamMemberCalendarSubscriptionFilters.All,
    },
    {
      id: TeamMemberCalendarSubscriptionFilters.Subscribe,
      value: TeamMemberCalendarSubscriptionFilters.Subscribe,
    },
    {
      id: TeamMemberCalendarSubscriptionFilters.UnSubscribe,
      value: 'Not Subscribe',
    },
  ];
  @ViewChildren('colorPicker') colorPickers!: QueryList<ElementRef> | any;
  @Input() meetings: any = [];
  subscribed = false;
  color!: string;

  userTenantTeamMembers$ = this.member$.getTeamMembers().pipe(
    map((data) =>
      data.map(
        (user) =>
          ({
            ...user,
            id: user.Id,
            email: user.Email,
            name: `${user.FirstName} ${user.LastName}`,
            photoURL: user.ProfilePictureUrl,
            color: getRandomColor()[0],
            selected: false,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
              0,
              1
            )}`,
          } as MeetingTeamMember)
      )
    )
  );
  listLoading: boolean = false;
  userTeamMembers: any[] = [];
  originalUserTeamMembers: any[] = [];
  selectedTeams: any = [];
  colours: any;
  userId: any;
  search$ = new BehaviorSubject('');
  filter$ = new BehaviorSubject(TeamMemberCalendarSubscriptionFilters.All);
  currentUser$ = this.store.select(AuthActions.selectCurrentUser);
  subscriptions$ = this.store.select(
    TeamMemberCalendarSubscriptionStore.selectAllTeamMemberCalendarSubscriptions
  );

  constructor(
    private teamService: TeamSubscriptionService,
    private member$: MeetingService,
    private store: Store
  ) {
    this.initTenantUsers();
  }

  ngOnInit(): void {
    let memberSubscription: Subscription;

    combineLatest([
      this.search$,
      this.filter$,
      this.currentUser$,
      this.subscriptions$,
    ]).subscribe(([search, filter, user]) => {
      if (memberSubscription) memberSubscription.unsubscribe();

      memberSubscription = this.store
        .select(TeamMemberStore.selectAllTeamMembers)
        .pipe(
          map((members) => members.filter((member) => member.Id !== user?.Id))
        )
        .subscribe((members) => {
          let entities: Dictionary<TeamMemberCalendarSubscription> = {};
          this.store
            .select(
              TeamMemberCalendarSubscriptionStore.selecTeamMemberCalendarSubscriptionEntities
            )
            .pipe(take(1))
            .subscribe((data) => {
              entities = data;
            });
          this.userTeamMembers = members.filter((member) => {
            let filtered = true;
            const index = `${member.FirstName ?? ''} ${member.LastName ?? ''} ${
              member.Email ?? ''
            }`
              .trim()
              .toLowerCase();

            switch (filter) {
              case TeamMemberCalendarSubscriptionFilters.Subscribe:
                filtered = !!entities[member.Id];
                break;
              case TeamMemberCalendarSubscriptionFilters.UnSubscribe:
                filtered = !entities[member.Id];
                break;
            }
            return index.includes(search.toLowerCase()) && filtered;
          });
        });
    });

    // this.search$.subscribe((term) => {
    //   if (memberSubscription) memberSubscription.unsubscribe();

    //   memberSubscription = this.store
    //     .select(TeamMemberStore.selectAllTeamMembers)
    //     .subscribe((members) => {
    //       this.userTeamMembers = members.filter((member) => {
    //         const index = `${member.FirstName ?? ''} ${member.LastName ?? ''} ${
    //           member.Email ?? ''
    //         }`
    //           .trim()
    //           .toLowerCase();

    //         return index.includes(term.toLowerCase());
    //       });
    //     });
    // });
    this.store.dispatch(TeamMemberStore.fetchTeamMembers({}));
    // this.userTenantTeamMembers$
    //   .pipe(
    //     takeUntil(this.unsubscribe$),
    //     map((data) => data.filter((rec: any) => rec.Id != this.userId))
    //   )
    //   .subscribe((members) => {
    //     this.originalUserTeamMembers = members;
    //     this.userTeamMembers = members;
    // this.retrieveSelectedMembers();
    // if (this.selectedTeams?.length && el.length) {
    //   el.map((item: any) => {
    //     item.selected = Array.from(
    //       this.selectedTeams,
    //       (e: any) => e.userId
    //     ).includes(item.Id);
    //     return item;
    //   });
    //   this.originalUserTeamMembers = el;
    //   this.userTeamMembers = el;
    //   return;
    // }

    // el.map((item: any) => ({
    //   ...item,
    //   selected: false,
    // }));
    // if (el.length) {
    //   (this.userTeamMembers = el),
    //     (this.originalUserTeamMembers = el),
    //     (this.listLoading = false);
    // }
    // });
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  retrieveSelectedMembers() {
    this.teamService.selectedTeamMembers$
      .pipe(
        takeUntil(this.unsubscribe$),
        map((events) => events.filter((event) => event.userId !== this.userId))
      )
      .subscribe((res) => {
        this.selectedTeams = res;
        if (this.selectedTeams.length > 0) {
          const arr = Array.from(this.selectedTeams, (e: any) => e.userId);
          const teamMembers = this.userTeamMembers.filter((user: any) =>
            arr.includes(user.Id)
          );
          console.log(teamMembers);

          this.teamService.teamsubject.next(teamMembers);
        }
      });
  }

  closeDialog() {
    this.teamService.asidesubject.next(false);
  }

  updateFormValueWithObject(field: string, value: any) {
    if (value?.id) {
      // this.form.get(field)?.setValue(value.id);
    }
  }

  selectUser(bool: boolean, user: any) {
    if (
      Array.from(this.selectedTeams, (e: any) => e.userId).includes(user.Id)
    ) {
      this.teamService.subject.next(this.selectedTeams);
      return;
    }
    user.selected = bool;
    if (bool) {
      this.selectedTeams?.push({ userId: user.Id });
    } else {
      this.selectedTeams = this.selectedTeams.filter(
        (e: any) => e.userId != user.Id
      );
    }
    this.teamService.subject.next(this.selectedTeams);
  }

  search(search: string) {
    // if (search) {
    //   let list = this.originalUserTeamMembers.filter(
    //     (el: any) =>
    //       el.name.toLowerCase().includes(search.toLowerCase()) ||
    //       el.email.toLowerCase().includes(search.toLowerCase())
    //   );
    //   this.userTeamMembers = list;
    //   return;
    // } else {
    //   this.userTeamMembers = this.originalUserTeamMembers;
    // }
    this.search$.next(search);
  }

  onColorChange(e: any, user: any) {
    this.color = e.target.value;
    const ind = this.selectedTeams.findIndex((e: any) => e.userId == user.Id);
    ind != -1
      ? (this.selectedTeams[ind].color = this.color)
      : this.selectedTeams.push({
          userId: user.Id,
          color: this.color,
        }),
      (user.selected = true);

    this.teamService.subject.next(this.selectedTeams);
  }

  openColorPickers(i: number) {
    this.colorPickers._results[i].click();
  }

  subscribeAll() {
    this.store.dispatch(
      TeamMemberCalendarSubscriptionStore.subscribeToAllCalendar({
        subscriptions: this.userTeamMembers.map((member) => ({
          Id: member.Id,
          Color: ColorUtil.uuidToHexColor(member.Id),
          Profile: member,
        })),
      })
    );
  }

  unSubscribeAll() {
    this.store.dispatch(
      TeamMemberCalendarSubscriptionStore.clearSubscription()
    );
  }

  onFilter(option: any) {
    console.log(option);
    this.filter$.next(option.id);
  }
}
