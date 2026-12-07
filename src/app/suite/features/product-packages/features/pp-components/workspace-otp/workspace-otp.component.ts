import { Component, ElementRef, Input, ViewChild, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormControl, Validators } from '@angular/forms';
import * as AuthActions from '@store/auth.store';
import { Store } from '@ngrx/store';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Actions, ofType } from '@ngrx/effects';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { PersistUserService } from 'src/app/suite/features/shared/services/persist-user.service';
import { CookieService } from 'ngx-cookie-service';
import { environment } from 'src/environments/environments';

interface WorkspaceModel { Id: string, name: string, imgUrl: string, subdomain: string, Email: string }

@Component({
  selector: 'app-workspace-otp',
  templateUrl: './workspace-otp.component.html',
  styleUrls: ['./workspace-otp.component.scss']
})
export class WorkspaceOtpComponent implements OnInit {
  @Input() workspace: WorkspaceModel = { Id: '1', name: 'No workspace found', imgUrl: '', subdomain: '', Email: '' };;
  sendLoading!: boolean;
  isVerify!: boolean;
  code: any = []
  private unsubscribe: Subject<void> = new Subject();

  tenantInit$: Observable<any>;
  tenantFail$: Observable<any>;
  isLoading$: Observable<any>;
  hasError$: Observable<any>;

  otpVerified$: Observable<any>;
  otpVerifiedFailed$: Observable<any>;
  forgotOtpVerified$: Observable<any>;

  @ViewChild("text1") private input1!: ElementRef;
  @ViewChild("text2") private input2!: ElementRef;
  @ViewChild("text3") private input3!: ElementRef;
  @ViewChild("text4") private input4!: ElementRef;

  emailLoading!: boolean;
  codeLoading!: boolean;
  inputDigit: any;
  timer: string = '';
  timerComplete!: boolean;
  sendError: any;

  currentUserEmail: string = '';

  userEmail = ''

  constructor(
    private store$: Store,
    private auth$: AuthService,
    private base$: BaseUrlService,
    private persistUser$: PersistUserService,
    private router: Router,
    private actions$: Actions,
    private dialog: MatDialog,
    private notifier: NotifierService,
    private toastr: ToastrService,
    private cookie$: CookieService,
  ) {

    this.tenantInit$ = this.actions$.pipe(ofType(AuthActions.initTenantRegSuccess));
    this.tenantFail$ = this.actions$.pipe(ofType(AuthActions.initTenantRegFailure));
    this.isLoading$ = this.store$.select(AuthActions.selectLoadingStatus);
    this.hasError$ = this.store$.select(AuthActions.selectError);

    this.otpVerified$ = this.actions$.pipe(ofType(AuthActions.verifyTenantOTPSuccess));
    this.otpVerifiedFailed$ = this.actions$.pipe(ofType(AuthActions.verifyTenantOTPFailed));
    this.forgotOtpVerified$ = this.actions$.pipe(ofType(AuthActions.verifyForgottenPasswordOTPSuccess));

  }

  ngOnInit() {
    this.timerComplete = true;
    this.initTenantUser();
  }

  initTenantUser() {
    this.store$
      .select(AuthActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        console.log(comp);
        // Uncomment after test
        this.userEmail = comp.Email;
        this.sendEmail();
      });
  }

  sendEmail() {
    this.emailLoading = true;
    this.code = []
    let type = 'Generic'
    let data = {
      Identifier: this.workspace.Email,
      IdentifierType: 'Email'
    }

    this.auth$.generateOTP(type, data).subscribe({
      next: (res) => {
        this.emailLoading = false
        // this.codeLoading = false
        // this.isotp = true
        this.toastr.info('OTP sent to your email', 'Success');
        clearInterval(this.inputDigit);
        this.countDown()
      }, error: (err) => {
        // this.codeLoading = false
      }
    })
  }

  // sendEmail() {
  //   this.emailLoading = true;
  //   this.notifier.updateLoading(true);
  //   if (this.userEmail){
  //     this.store$.dispatch(AuthActions.initializeTenantReg({ adminEmail: this.userEmail }));
  //     localStorage.setItem('adminEmail',this.userEmail! )
  //      console.log('user email',this.userEmail);

  //     this.tenantInit$.pipe(
  //       takeUntil(this.unsubscribe)
  //       ).subscribe({
  //         next: () => {
  //         this.emailLoading = false
  //         this.notifier.updateLoading(false);

  //         this.isVerify = !this.isVerify
  //         this.toastr.info('OTP sent to your email', 'Success');
  //         this.countDown()
  //         this.toastr.info('OTP sent to your email', 'Success');
  //       },
  //       error: err => {
  //         this.emailLoading = false;
  //         this.notifier.updateLoading(false);
  //          console.log(err);
  //         this.sendError = err.error.ResponseMessage
  //         // this.toastr.error('Error sending OTP', 'Error');
  //         if(err.error.ResponseCode == '409'){
  //           this.toastr.info(err.error.ResponseMessage, 'Info!');
  //           this.router.navigate(['/auth/get-started?app=joble']);
  //         }
  //       }
  //     })
  //     this.tenantFail$.pipe(
  //       takeUntil(this.unsubscribe)
  //       ).subscribe({
  //         next: (err) => {
  //            console.log("Otp not sent", err);
  //           this.emailLoading = false
  //           this.notifier.updateLoading(false);
  //           this.sendError = err.err.error.ResponseMessage
  //           this.toastr.info(err.err.error.ResponseMessage, 'Info!');
  //           this.router.navigate(['/auth/get-started?app=joble']);
  //         },
  //         error: err => {
  //           this.emailLoading = false
  //           this.notifier.updateLoading(false);
  //           this.sendError = err.err.error.ResponseMessage
  //            console.log("error");
  //            console.log(err);
  //           // this.toastr.error('Error sending OTP', 'Error');
  //         }
  //       })
  //   }
  // }

  verifyCode() {
    this.codeLoading = true
    let otp = this.code.join('')
    let data = {
      // Identifier: this.userEmail,
      Identifier: this.workspace.Email,
      IdentifierType: 'Email',
      Token: otp
    }

    this.auth$.verifyToken(data).pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res) => {
        // this.dialogRef.close()
        //call endpoint to get token here
        // localStorage.setItem('isVerified', 'verified')
        this.toastr.info(res['ResponseMessage'], 'Success')
        let subdomain = this.workspace.subdomain
        let appName = 'joble'
        // this.cookie$.delete('subdomain', '/')
        this.auth$.updateDomain(subdomain)
          .pipe(takeUntil(this.unsubscribe))
          .subscribe({
            next: res => {
              this.codeLoading = false
              if (res['ResponseMessage']) {
                this.store$.select(AuthActions.selectCurrentUser)
                  .pipe(takeUntil(this.unsubscribe)).subscribe((user: any) => {
                    this.cookie$.set('subdomain', subdomain, 30, '/', '.' + environment.domain);
                    // this.persistUser$.updateTenantUser({ userData: user, subdomain, appName })
                    document.location.href = `https://${subdomain}.${appName}.${environment.domain}`
                  });
              } else {
                this.toastr.error(res.ResponseMessage, 'Error')
              }
            }, error: err => {
              this.codeLoading = false
              this.toastr.error(err.error.Message || err.error.ResponseMessage, 'Error')
            }
          })
      }, error: (err) => {
        this.codeLoading = false
        // this.codeError = err.ResponseMessage
        this.toastr.error(err.error.Message || err.error.ResponseMessage, 'Error')
      }
    })
  }

  sendCode() {
    if (this.code.length > 3 && this.workspace.Email) {
      this.codeLoading = true

      let otp = this.code.join('')
      this.store$.dispatch(AuthActions.verifyTenantOTP({ otp: otp, adminEmail: this.workspace.Email! }));

      this.otpVerified$.pipe(
        takeUntil(this.unsubscribe)
      ).subscribe({
        next: (res: any) => {
          console.log("res", res)
          this.codeLoading = false
          this.toastr.info('OTP Verified Successfully', 'Success');

          this.dialog.closeAll();
        },
        error: err => {
          this.codeLoading = false
        }
      })

      this.otpVerifiedFailed$.pipe(
        takeUntil(this.unsubscribe)
      ).subscribe({
        next: (res: any) => {
          this.codeLoading = false
          console.log("res", res)
          this.toastr.error('OTP Not Verified, check your email again', 'Error');
          // this.otpFails = true;
        },
        error: err => {
          this.codeLoading = false
        }
      })
    }
  }

  addCode(index: number, value: any, event: any) {
    for (let i = index; i < value.length; i++) {
      this.code[i] = value[i]
    }

    let element;

    if (!event.code.includes('Digit') && !event.code.includes('Backspace')) {
      return;
    }
    if (event.code !== 'Backspace') {
      this.navText(index + 1)
    }
    if (event.code === 'Backspace') {
      this.code.splice(index, 1)
      this.navText(index - 1)
    }

    if (event.code === 'Space') {
      this.code.splice(index, 1)
      return;
    }

    if (element == null) {
      return;
    }
  }

  navText(id: number) {
    switch (id) {
      case 0:
        this.input1.nativeElement.focus()
        break;
      case 1:
        this.input2.nativeElement.focus()
        break;
      case 2:
        this.input3.nativeElement.focus()
        break;
      case 3:
        this.input4.nativeElement.focus()
        break;
      default:
        break;
    }
  }

  countDown() {
    let start = 30
    this.inputDigit = setInterval(() => {
      this.timerComplete = false

      start = start - 1

      this.timer = 0 + ' : ' + start
      if (start == 0) {
        this.timerComplete = true
        clearInterval(this.inputDigit);
      }
    }, 1000)
  }

  onSubmit() {
    this.dialog.closeAll();
  }

  ngOnDestroy() {
    this.timerComplete = true;
    clearInterval(this.inputDigit);
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }
}
