import {
  Component,
  EventEmitter,
  Injector,
  OnInit,
  Optional,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { UserService } from '../../services/UserService';
import { ToastrService } from 'ngx-toastr';
import { CookieService } from 'ngx-cookie-service';
import { CommonModule } from '@angular/common';

export interface InviteeData {
  email: string;
  role: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule],
  selector: 'app-invite-people',
  templateUrl: './invite-people.component.html',
  styleUrls: ['./invite-people.component.css'],
  // providers: [
  //   { provide: MatDialogRef },
  //   { provide: MAT_DIALOG_DATA, useValue: {} },
  // ],
})
export class InvitePeopleComponent implements OnInit {
  inviteesForm: InviteeData[] = [{ email: '', role: 'Team Member' }];
  user: any;
  subdomain: string = '';

  constructor(
    @Optional() public dialogRef: MatDialogRef<InvitePeopleComponent>,
    private userService: UserService,
    private cookie: CookieService
  ) {}

  ngOnInit(): void {
    console.log(this.dialogRef);
  }

  addInvitee() {
    let newInvitee: InviteeData = {
      email: '',
      role: 'Team Member',
    };
    this.inviteesForm.push(newInvitee);
  }

  clearInviteeForm() {
    this.inviteesForm = [];
  }
  selectRole(index: number, role: string) {
    let selectedField = this.inviteesForm[index];
    selectedField.role = role;
    this.inviteesForm[index] = { ...selectedField };
  }

  closeModal() {
    this.clearInviteeForm();
    this.dialogRef?.close();
  }

  sendInvite() {
    this.userService.userSubject.subscribe((user) => {
      this.user = user;
    });
    // this.userService.userSubdomain.subscribe((subdomain) => {
    //   this.subdomain = subdomain;
    // });
    const subdomain = this.cookie.get('subdomain');
    const invitees = this.inviteesForm.map((e) => ({
      Email: e.email,
      RoleId: 'Team Member',
      Application: 'Joble',
    }));
    this.userService.inviteUsers(invitees, subdomain).subscribe({
      next: () => {
        this.dialogRef?.close();
      },
      error: (error) => {
        console.log(error);
        // this.toastr.error();
      },
    });
  }

  removeInvitee(index: number) {
    this.inviteesForm.splice(index, 1);
  }
}
