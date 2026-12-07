import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCompanyTwoFactorConfig, selectCurrentUserCompany, selectCurrentUserProfile } from '@store/auth.store';
import { AuthService } from '../../shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import * as AuthActions from '@store/auth.store';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-two-fa',
  templateUrl: './two-fa.component.html',
  styleUrls: ['./two-fa.component.scss']
})
export class TwoFaComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  isTwoFact: boolean = false;
  faloading: boolean = false;
  otpLoading: boolean = false;
  authsucess: boolean = false;

  step: number = 1;
  companytwofa: number = 0;
  option: number = 0;
  type: number = 0;

  totp: string = '';
  twoFAtype: string = '';
  smsotp: string = '';
  userEmail: string = '';
  phoneNumber: string = '';
  subdomain: string = '';
  codeError: string = '';

  authenticatorApp: any;

  constructor(private store: Store, private auth$: AuthService, private toastr: ToastrService) {
    this.store.select(selectCurrentUserProfile).subscribe(user => {
      this.userEmail = user?.Email || ''
      this.phoneNumber = user?.PhoneNumber || ''
      this.isTwoFact = user?.IsTwoFactorEnabled || false
      // this.usertwoFact = user?.IsTwoFactorEnabled || false
      this.option = user?._2FAOptions || 0
    })

    this.store.select(selectCompanyTwoFactorConfig).subscribe(twofa => {
      this.companytwofa = twofa?.options || 0
    })

    this.store.select(selectCurrentUserCompany).subscribe(company => {
      this.subdomain = company?.tenant.Subdomain || ''
    })
  }

  setup2fa(type: number) {
    this.type = type
    this.twoFAtype = type == 2 ? 'App' : type == 3 ? 'Email' : 'SMS';
    let params = {
      Email: this.userEmail,
      options: type,
      Subdomain: this.subdomain
    }
    this.faloading = true
    this.auth$.setupTwoFA(params).subscribe({
      next: res => {
        this.faloading = false
        this.step = 0
        if (type == 1 || type == 3) {
          clearInterval(this.inputDigit);
          this.countDown()
        } else {
          this.authenticatorApp = res.Data
        }
      }, error: err => {
        this.faloading = false
      }
    })
  }

  getGenericOtp() {
    // let type = 'Generic'
    let type = 5
    let data = {
      Identifier: this.twoFAtype == 'Email' ? this.userEmail : this.phoneNumber,
      IdentifierType: '_2FA'
    }

    this.auth$.generateOTP(type, data).subscribe({
      next: (res) => {
        this.faloading = false
        this.step = 0
        clearInterval(this.inputDigit);
        this.countDown()
      }, error: (err) => {
        this.faloading = false
      }
    })
  }

  otpError: string = ''
  enabletotp() {
    this.otpError = ''
    let load = {
      Code: this.totp,
      options: this.type,
    }
    this.otpLoading = true
    this.auth$.enableTwoFA(load).subscribe({
      next: res => {
        this.otpLoading = false
        this.step = 1
        this.authsucess = true
      }, error: err => {
        this.otpLoading = false
        this.authsucess = false
        this.otpError = err.error.ResponseMessage
      }
    })
  }

  verifyCode() {
    let phone = '';
    if (this.phoneNumber) {
      phone = this.phoneNumber.startsWith('0') ? this.phoneNumber.replace('0', '+234') : this.phoneNumber
    }
    let data = {
      Identifier: this.twoFAtype == 'Email' ? this.userEmail : this.phoneNumber,
      IdentifierType: this.twoFAtype == 'Email' ? 1 : 0,
      Token: this.smsotp
    }

    this.otpLoading = true
    this.auth$.verifyToken(data).subscribe({
      next: (res) => {
        this.otpLoading = false
        this.toastr.info(res['ResponseMessage'], 'Success')
        this.verifyOtp()
      }, error: (err) => {
        this.otpLoading = false
        this.codeError = err.error.ResponseMessage
        this.toastr.error(this.codeError, 'Error')
      }
    })
  }

  verifyOtp() {
    let load = {
      options: this.type,
    }
    this.otpLoading = true
    this.auth$.enableTwoFA(load).subscribe({
      next: res => {
        this.otpLoading = false
        this.step = 1
        this.authsucess = true
      }, error: err => {
        this.otpLoading = false
        this.authsucess = false
      }
    })
  }

  sendAgain() {
    this.setup2fa(this.type)
  }

  success() {
    this.authsucess = false
    this.auth$.postLogin().subscribe({
      next: (res) => {
        if (res) {
          this.store.dispatch(AuthActions.loginSuccess({ user: res }));
        }
      },
      error: (err) => {
        console.log('error', err.error);
      },
    });
  }

  inputDigit: any;
  timer: string = '';
  timerComplete: boolean = false;

  countDown() {

    clearInterval(this.inputDigit)
    let start = 30
    this.inputDigit = setInterval(() => {
      this.timerComplete = false

      start = start - 1

      this.timer = 0 + ' : ' + start

      console.log(this.timer, 'timer');

      if (start < 0) {
        clearInterval(this.inputDigit);
        this.timerComplete = true
      }
    }, 1000)
  }

  close() {
    this.auth$.logout()
  }
}
