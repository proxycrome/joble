import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, map, startWith, takeUntil } from 'rxjs';
import * as UserActions from '@store/user.store';
import * as AuthActions from '@store/auth.store';
import * as TeamMemberActions from '@store/team-member.store';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
// import { UserService } from '../../../job-chat/services/user.service';
import { TimesheetService } from 'src/app/suite/features/shared/services/timesheet.service';

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  disabled: boolean;
  photoURL: string;
  avatarText: string;
}

@Component({
  selector: 'app-add-member-team',
  templateUrl: './add-member-team.component.html',
  styleUrls: ['./add-member-team.component.scss'],
})
export class AddMemberTeamComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  userTenantTeamMembers$: any;
  userCompany: any;
  userTeamMembers: any;
  originalUserTeamMembers: any;
  colors: string[] = [];
  saveLoading!: boolean;

  constructor(
    private dialogref: MatDialogRef<AddMemberTeamComponent>,
    private store$: Store,
    private toastr: ToastrService,
    // private actions$: Actions,
    private timesheet$: TimesheetService,
    @Inject(MAT_DIALOG_DATA) public data: { team: any; list: [] }
  ) {
    this.initTenantUsers();

    this.userTenantTeamMembers$ = this.store$
      .select(TeamMemberActions.selectAllTeamMembers)
      .pipe(
        map((data) => {
          console.log(this.data.list);
          return data.map(
            (user: any) =>
              ({
                ...user,
                id: user.Id,
                email: user.Email,
                name: user.FirstName + ' ' + user.LastName,
                photoURL: user.ProfilePictureUrl,
                disabled: this.data.list.find((el: any) => user.Id == el.Id)
                  ? true
                  : false,
                selected: false,
                avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
                  0,
                  1
                )}`,
              } as MeetingTeamMember)
          );
        })
      );
  }

  initTenantUsers() {
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userCompany = comp;
      });
  }

  ngOnInit(): void {
    this.userTenantTeamMembers$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => {
        (this.userTeamMembers = el),
          (this.originalUserTeamMembers = el),
          console.log(this.userTeamMembers),
          (this.colors = getRandomColor(this.originalUserTeamMembers.length));
      });
  }

  select(user: any) {
    user.selected = !user.selected;
  }

  close() {
    this.dialogref.close();
  }

  save() {
    let list: any = [];
    this.saveLoading = true;
    this.userTeamMembers.filter((e: MeetingTeamMember) =>
      e.selected ? list.push(e.id) : null
    );

    this.timesheet$
      .addInternalTeamMembers(this.data.team.id, list)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.saveLoading = false;
          if (res['ResponseCode'] == '200') {
            this.toastr.success(res['data'], 'Added Successfully');
            this.dialogref.close(list);
          } else {
            this.toastr.error(res['data'], 'Error');
          }
        },
        error: (err) => {
          this.saveLoading = false;
          this.toastr.error(
            err?.error?.errorMessage || err?.error,
            'Failed, try again.'
          );
        },
      });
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
}
