import { Component, Input, OnInit, Output, EventEmitter, ElementRef, HostListener, Renderer2, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TeamActions from '@store/team-member.store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { Subject, map, startWith, takeUntil, tap } from 'rxjs';
import { TeamMemberModel } from '../../models/team/team-member.model';
import * as authActions from '@store/auth.store';
import { UserModel } from '../../models/user/user.model';
import { userProfileModel } from '../../models/user/profile.model';

interface TeamMember {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePicURL: string;
  fullName: string;
  selected?: boolean;
}

@Component({
  selector: 'app-assignee',
  templateUrl: './assignee.component.html',
  styleUrls: ['./assignee.component.scss']
})
export class AssigneeComponent implements OnInit, OnDestroy {
  @Input() title: string = "Assignees"
  @Output() closeAssigneeComponent = new EventEmitter<void>();

  userTeamMembers: TeamMember[] = [];
  selectedMembers: TeamMember[] = [];
  userId: any;
  private unsubscribe$: Subject<void> = new Subject();
  loggedInUser: TeamMember = {
    id: '',
    email: '',
    firstName: '',
    lastName: '',
    profilePicURL: '',
    fullName: ''
  }
  teams: TeamMember[] = [];
  searchResults: TeamMember[] = [];
  @Output() selectedMember = new EventEmitter<TeamMember[]>();
  userNotFoundMessage: string = '';
  private clickListener: (() => void) | null = null;

  constructor(
    private store: Store,
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) {
    this.store
      .select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });

    this.store
      .select(authActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((user: any) => {
        this.loggedInUser.id = user.UserId;
        this.loggedInUser.email = user.Email;
        this.loggedInUser.firstName = user.FirstName;
        this.loggedInUser.lastName = user.LastName;
        this.loggedInUser.profilePicURL = user.ProfilePictureUrl;
        this.loggedInUser.fullName = `${user.FirstName} ${user.LastName}`
      });

    this.store.select(TeamActions.selectAllTeamMembers).pipe(takeUntil(this.unsubscribe$))
      .subscribe((teamMemebers: any) => {
        this.userTeamMembers = teamMemebers.map((item: any) => ({
          id: item.Id,
          email: item.Email,
          firstName: item.FirstName,
          lastName: item.LastName,
          profilePicURL: item.ProfilePictureUrl,
          fullName: `${item.FirstName} ${item.LastName}`
        }));
      });
  }

  ngOnInit() {
    this.teams = [...this.userTeamMembers];
    this.moveLoggedInUserToFirst(this.loggedInUser.id);

    setTimeout(() => { // Ensures the component is fully rendered before listening
      this.clickListener = this.renderer.listen('document', 'mousedown', (event: Event) => {
        if (!this.elementRef.nativeElement.contains(event.target)) {
          console.log('Clicked outside app-assignee, closing it');
          this.closeAssigneeComponent.emit();
        }
      });
    });
  }

  ngOnDestroy() {
    if (this.clickListener) {
      this.clickListener();
    }
  }

  searchUser(event: any) {
    this.filterTeamMembers(event);
  }

  filterTeamMembers(searchText: string): void {
    const lowerCaseSearchText = searchText.toLowerCase();

    this.searchResults = this.teams.filter(member =>
      member.fullName.toLowerCase().includes(lowerCaseSearchText) ||
      member.email.toLowerCase().includes(lowerCaseSearchText)
    );

    if (this.searchResults.length === 0) {
      this.userNotFoundMessage = 'User not found';
    } else {
      this.userNotFoundMessage = ''; // Clear the message if users are found
    }
  }


  moveLoggedInUserToFirst(id: string): void {
    const index = this.teams.findIndex(member => member.id === id);

    if (index > -1) {
      // Remove the member from its current position
      const [member] = this.teams.splice(index, 1);
      // Insert the member at the beginning of the array
      this.teams.unshift(member);
    }
  }

  selectedTeamMember(teamMember: TeamMember) {
    // this.selectedMember.emit(teamMember);
  }

  selectMember(teamMember: TeamMember) {
    teamMember.selected = !teamMember.selected

    let mems = this.userTeamMembers.filter(e => e.selected)

    console.log(mems);
    this.selectedMember.emit(mems)
    // console.log(teamMember);

    // let mem = this.selectedMembers.find(e => e.id == teamMember.id)
    // if (mem) {
    //   this.selectedMembers.splice(this.selectedMembers.indexOf(mem), 1)
    // } else {
      // this.selectedMembers.push(teamMember)
      // console.log(this.selectedMembers);
      
    // }
  }


  @HostListener('document:click', ['$event.target'])
  onClickOutside(target: HTMLElement) {
    if (!this.elementRef.nativeElement.contains(target)) {
      this.closeAssigneeComponent.emit();
    }
  }

}
