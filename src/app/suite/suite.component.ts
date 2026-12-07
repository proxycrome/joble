import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { AuthCheckComponent } from './features/shared/components/auth-check/auth-check.component';
import { Store } from '@ngrx/store';
import * as UserActions from '@store/user.store';
import { Observable, Subject, take, takeUntil } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { AuthService } from './features/shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { UserService } from './features/shared/services/user.service';
import {
  selectCompanyTwoFactorConfig,
  selectCurrentUser,
  selectCurrentUserId,
  selectCurrentUserPackages,
  selectCurrentUserProfile,
} from '@store/auth.store';
import * as TeamActions from '@store/team-member.store';
import * as jobidActions from '@store/jobid.store';
import { ExpiredDialogComponent } from './features/shared/components/expired-dialog/expired-dialog.component';

@Component({
  selector: 'app-suite',
  templateUrl: './suite.component.html',
  styleUrls: ['./suite.component.scss'],
})
export class SuiteComponent implements OnInit, OnDestroy {
  private unsubscribe: Subject<void> = new Subject();

  userPackages: any = [];
  userId: string | undefined;
  verified: string = '';
  scroller = () => {
    window.scroll({ behavior: 'instant', left: 0, top: 0 });
  };
  option: number = 0;
  isTwoEnabled: boolean = false;
  require2FA: boolean = false;
  showTwoFA: boolean = false;

  constructor(
    private auth: AuthService,
    private dialog: MatDialog,
    private store$: Store
  ) {
    this.store$
      .select(selectCurrentUserId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((el) => (this.userId = el));

    this.store$.select(selectCompanyTwoFactorConfig)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp) => this.require2FA = comp.Require2FA)


    this.store$.select(selectCurrentUserProfile)
      .subscribe(user => {
        this.option = user?._2FAOptions || 0
        this.userId = user?.UserId || ''
        this.isTwoEnabled = user?.IsTwoFactorEnabled || false
        this.check2FA()
      })

    this.store$.dispatch(TeamActions.fetchTeamMembers({}));
    this.store$.dispatch(
      jobidActions.getUserJobIdProfile({ userId: this.userId || '' })
    );
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.scroller);
  }

  ngOnInit(): void {
    this.verified = this.auth.isVerified!;
    
    if (this.option != 3 && this.option != 1) {
      this.verified = 'verified';
      localStorage.setItem('isVerified', 'verified');
    } else {
      if (!this.verified) {
        this.dialog.closeAll();
        this.store$.dispatch(
          UserActions.getLoggedInUser({ userId: this.userId || '' })
        );
        this.checkAuth();
      } else {
        this.checkAccess()
      }
    }
    window.onscroll = this.scroller;
  }

  check2FA() {
    if (!this.isTwoEnabled && this.require2FA) {
      this.showTwoFA = true
      return
    }
  }

  getUserData(id: any) { }

  checkLoading: boolean = false;
  checkAccess() {
    this.checkLoading = true
    this.auth.getCompanySubscriptionStatus('Joble')
      .subscribe({
        next: res => {
          this.checkLoading = false
          if (!res.Data.FreeTrialExpired) {
            // this.openRoute(product)
          } else {
            let dialogConfig = new MatDialogConfig();
            dialogConfig.width = '40em'
            dialogConfig.data = 'Joble'
            this.dialog.open(ExpiredDialogComponent, dialogConfig).afterClosed()
              .subscribe(el => {
                console.log(el);
              })
          }
        }
      })
  }

  checkAuth() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.maxWidth = '100%';
    dialogConfig.minHeight = '40vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.disableClose = true;
    dialogConfig.backdropClass = 'back-drop-key';
    dialogConfig.panelClass = 'custom-popup';
    this.dialog
      .open(AuthCheckComponent, dialogConfig)
      .afterClosed()
      .subscribe((res) => {
        if (res) {
          this.verified = 'verified';
          localStorage.setItem('isVerified', 'verified');
        }
      });
  }
}
