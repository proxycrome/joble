import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { Subject, map, startWith, takeUntil, tap } from 'rxjs';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { MemberService } from 'src/app/suite/features/shared/services/member.service';
import { environment } from 'src/environments/environments';

import * as TeamActions from '@store/team-member.store';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import { COMMA, ENTER, SPACE } from '@angular/cdk/keycodes';

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  photoURL: string;
  avatarText: string;
}

@Component({
  selector: 'app-add-team-members',
  templateUrl: './add-team-members.component.html',
  styleUrls: ['./add-team-members.component.scss'],
})
export class AddTeamMembersComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;

  lists: any = [];
  userId: any;
  userTeamMembers: MeetingTeamMember[] = [];
  originalUserTeamMembers: MeetingTeamMember[] = [];
  selectedMembers: Record<string, MeetingTeamMember> = {};
  // map((data) => data.filter((rec) => rec.Id != this.userId)),

  listLoading: boolean = true;
  userTenantTeamMembers$ = this.store
    .select(TeamActions.selectAllTeamMembers)
    .pipe(
      startWith([]),
      map((data) => data.filter((rec) => rec.Id != this.userId)),
      map((data) =>
        data.map(
          (user: any) =>
            ({
              ...user,
              id: user.Id,
              email: user.Email,
              name: `${user.FirstName} ${user.LastName}`,
              photoURL: user.ProfilePictureUrl,
              selected: this.data.userlist.find((el: any) => user.Id == el.id)
                ? true
                : false,
              avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
                0,
                1
              )}`,
            } as MeetingTeamMember)
        )
      )
    );
  colors!: string[];
  emails: any = [];
  erroremail: string = '';

  constructor(
    private dialogref: MatDialogRef<AddTeamMembersComponent>,
    private member$: MeetingService,
    private store: Store,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.store
      .select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
        // this.userEmail = comp.user.Email;
      });

    const list: MeetingTeamMember[] = this.data.userlist || [];
    list.forEach((d) => {
      this.selectedMembers[d.id] = d;
    });
  }

  ngOnInit(): void {
    this.userTenantTeamMembers$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el) => {
        el = el.map((user) => {
          return {
            ...user,
            selected: this.data.userlist.find((el: any) => user.id == el.id),
          };
        });
        this.userTeamMembers = el;
        this.originalUserTeamMembers = el;
        this.listLoading = false;
        this.colors = getRandomColor(this.originalUserTeamMembers.length);
      });

    if (this.data.external) {
      this.emails.push(...this.data.external);
    }
  }

  select(user: MeetingTeamMember) {
    user.selected = !user.selected;
    if (this.selectedMembers[user.id]) {
      delete this.selectedMembers[user.id];
      return;
    }

    this.selectedMembers[user.id] = user;
  }

  save() {
    let list: MeetingTeamMember[] = Object.values(this.selectedMembers);
    // this.userTeamMembers.filter((e) => (e.selected ? list.push(e) : null));

    this.data.type
      ? this.dialogref.close({ external: this.emails, internal: list })
      : this.dialogref.close(list);
  }

  close() {
    this.dialogref.close();
  }

  searchUser(search: string) {
    this.userTeamMembers = this.originalUserTeamMembers;
    if (search) {
      this.userTeamMembers = this.userTeamMembers.filter(
        (el: any) =>
          el.name.toLowerCase().includes(search.toLowerCase()) ||
          el.email.toLowerCase().includes(search.toLowerCase())
      );
      return;
    }
  }

  random_bg_color() {
    var x = Math.floor(Math.random() * 256);
    var y = Math.floor(Math.random() * 256);
    var z = Math.floor(Math.random() * 256);
    var bgColor = 'rgb(' + x + ',' + y + ',' + z + ')';

    let doc = document.getElementsByClassName('txt');

    // doc ? doc.style.background = bgColor : null
  }

  examp: any;

  update() {
    this.add();
  }

  add(event?: MatChipInputEvent) {
    const value = (event?.value || this.examp).trim();
    let emails: any = [];

    emails = value.toString().split(',');

    emails.map((em: string) => {
      // Add our email
      if (em) {
        var mailformat =
          /^[a-zA-Z0-9.!#$%&’*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

        if (em.trim().match(mailformat)) this.emails.push(em);
        else {
          this.erroremail = 'Not a valid Email';
          setTimeout(() => {
            this.erroremail = '';
          }, 2000);
        }
      }
      // Clear the input value
      this.examp = '';
      event?.chipInput!.clear();
    });
  }

  remove(email: any) {
    const index = this.emails.indexOf(email);
    if (index >= 0) {
      this.emails.splice(index, 1);
    }
  }

  edit(email: any, event: MatChipEditedEvent) {
    const value = event.value.trim();
    // Remove email if it no longer has a name
    if (!value) {
      this.remove(email);
      return;
    }

    // Edit existing email
    const index = this.emails.indexOf(email);
    if (index >= 0) {
      this.emails[index] = value;
    }
  }
}
