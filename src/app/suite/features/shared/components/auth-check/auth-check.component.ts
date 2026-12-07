import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';
import { AuthService } from '../../services/auth.service';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import * as UserActions from '@store/user.store';
import { selectCurrentUserProfile } from '@store/auth.store';

@Component({
  selector: 'app-auth-check',
  templateUrl: './auth-check.component.html',
  styleUrls: ['./auth-check.component.scss']
})
export class AuthCheckComponent implements OnInit {
  private unsubscribe: Subject<void> = new Subject();
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  userData: any;
  pageLoading: boolean = false;
  errorOccured: boolean = false;

  code: any = []
  @ViewChild("text1") private input1!: ElementRef;
  @ViewChild("text2") private input2!: ElementRef;
  @ViewChild("text3") private input3!: ElementRef;
  @ViewChild("text4") private input4!: ElementRef;

  codeLoading!: boolean;
  inputDigit: any;
  timer: string = '';
  timerComplete!: boolean;
  type: string = 'Email';
  codeError: any;
  retrieveSuccess: Observable<any>;
  retrieveFailure: Observable<any>;
  phoneNumber: any;
  data: any;

  constructor(
    private dialogRef: MatDialogRef<AuthCheckComponent>,
    private auth$: AuthService,
    private actions$: Actions,
    private toastr: ToastrService,
    private store$: Store,
    // @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.retrieveSuccess = this.actions$.pipe(
      ofType(UserActions.getLoggedInUserSuccess)
    );
    this.retrieveFailure = this.actions$.pipe(
      ofType(UserActions.getLoggedInUserFailure)
    );

    this.store$.select(selectCurrentUserProfile)
      .subscribe(user => {
        this.data = user
      })
  }

  ngOnInit(): void {
    if (this.data) {
      this.userData = this.data
      this.phoneNumber = this.data.PhoneNumber
      if (this.userData._2FAOptions == 1) {
        this.sendPhone()
      } else {
        this.sendEmail()
      }
    }
  }

  getUserData() {
    this.retrieveSuccess.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res) => {
        if (res.Data) {
          this.userData = res
        }
      },
    });

    this.retrieveFailure.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (err) => {
        // this.toastr.error('Error retrieving user details', 'Error');
      },
    });
  }

  sendAgain() {
    this.code = []
    if (this.type == 'Email') {
      this.sendEmail()
    } else {
      this.sendPhone()
    }
  }

  sendPhone() {
    this.type = 'Phone'
    this.code = []
    let type = '_2FA'
    let data = {
      Identifier: this.phoneNumber.startsWith('0') ? this.phoneNumber.replace('0', '+234') : this.phoneNumber,
      IdentifierType: 'Phone'
    }

    this.auth$.generateOTP(type, data).subscribe({
      next: (res) => {
        // this.codeLoading = false
        // this.isotp = true
        this.toastr.success('Token sent to your Phone Number', 'Success')
        this.code = []
        this.input1.nativeElement.focus()
        clearInterval(this.inputDigit);
        this.countDown()
      }, error: (err) => {
        // this.codeLoading = false
      }
    })
  }

  sendEmail() {
    this.type = 'Email'
    this.code = []
    let type = '_2FA'
    let data = {
      Identifier: this.userData.Email,
      IdentifierType: 'Email'
    }

    this.auth$.generateOTP(type, data).subscribe({
      next: (res) => {
        // this.codeLoading = false
        // this.isotp = true
        this.toastr.success('Token sent to your Email', 'Success')
        this.code = []
        this.input1.nativeElement.focus()
        clearInterval(this.inputDigit);
        this.countDown()
      }, error: (err) => {
        // this.codeLoading = false
      }
    })
  }

  verifyCode() {
    let otp = this.code.join('')
    let phone = '';
    if (this.phoneNumber) {
      phone = this.phoneNumber.startsWith('0') ? this.phoneNumber.replace('0', '+234') : this.phoneNumber
    }
    let data = {
      Identifier: this.type == 'Email' ? this.data?.Email : phone,
      IdentifierType: this.type == 'Email' ? 1 : 0,
      Token: otp
    }

    this.codeLoading = true
    this.auth$.verifyToken(data).pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res) => {
        this.codeLoading = false
        this.dialogRef.close('verify')
        //call endpoint to get token here
        localStorage.setItem('isVerified', 'verified')
        this.toastr.info(res['ResponseMessage'], 'Success')
      }, error: (err) => {
        this.codeLoading = false
        this.input1.nativeElement.focus()
        this.code = []
        // this.dialogRef.close()
        // //call endpoint to get token here
        // localStorage.setItem('isVerified', 'verified')
        // this.toastr.info(err['ResponseMessage'], 'Success')
        this.code = []
        this.codeError = err.error.ResponseMessage
        // this.toastr.error(err.error.ResponseMessage, 'Error')
      }
    })
  }

  close() {
    this.auth$.logout()
  }

  addCode(index: number, value: any, event: any) {
    // if(this.code.length == 5){
    //   this.sendCode()
    // }

    for (let i = index; i < value.length; i++) {
      this.code[i] = value[i]
    }

    let element;

    if (!event?.code?.includes('Digit') && !event?.code?.includes('Backspace')) {
      return;
    }
    if (event.code !== 'Backspace') {
      this.navText(index + 1)
    }
    if (event.code === 'ArrowLeft') {
      this.navText(index - 1)
    }
    if (event.code === 'ArrowRight') {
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


    if (this.code.length == 4 && event.code === 'Enter') {
      this.verifyCode()
    }

    if (element == null) {
      return;
    }
  }

  show() {
    let key = this.code.filter((k: string) => k)
    if (key.length == 4) {
      this.verifyCode()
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
    clearInterval(this.inputDigit)
    let start = 30
    this.inputDigit = setInterval(() => {
      this.timerComplete = false

      start = start - 1

      this.timer = 0 + ' : ' + start
      if (start < 0) {
        clearInterval(this.inputDigit);
        this.timerComplete = true
      }
    }, 1000)
  }

  scramble(number: string) {
    if (number) {
      let n = number.substring(4, 8)
      let k = number.replace(n, '****')
      return k;
    } else return ''
  }
}
