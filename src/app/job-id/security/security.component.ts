import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectCompanyTwoFactorConfig, selectCurrentUser, selectCurrentUserCompany, selectCurrentUserProfile } from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { ResetPasswordComponent } from 'src/app/suite/features/shared/components/reset-password/reset-password.component';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import * as AuthActions from '@store/auth.store';

@Component({
  selector: 'app-security',
  templateUrl: './security.component.html',
  styleUrls: ['./security.component.scss']
})
export class SecurityComponent {
  activeFilterParam: string = 'Change Password';
  passwordForm: FormGroup;
  codeError: string = '';
  loading: boolean = false;
  store = inject(Store)

  isTwoFact: boolean = false;
  usertwoFact: boolean = false;

  enterpassword: boolean = false;
  faloading: boolean = false;
  otpLoading: boolean = false;
  authsucess: boolean = false;
  step: number = 1;
  type: number = 0;
  twoFAtype: string = '';
  userEmail: string = '';
  phoneNumber: string = '';
  subdomain: string = '';
  authenticatorApp: any;
  totp: string = '';
  smsotp: string = '';
  companytwofa: number = 0;
  option: number = 0;

  filterButtons: any = [
    { name: 'Change Password' },
    { name: 'Two-Factor Authentication (2FA)' },
  ];

  passwordRequirements = [
    { message: 'At least 8 characters', isValid: false },
    { message: 'At least one uppercase letter', isValid: false },
    { message: 'At least one lowercase letter', isValid: false },
    { message: 'At least one number', isValid: false },
    { message: 'At least one symbol character', isValid: false },
    { message: 'Prohibit part of username as password', isValid: false },
  ];
  currentUserName: string = '';
  constructor(private fb: FormBuilder, private auth$: AuthService, private toastr: ToastrService) {
    this.passwordForm = this.fb.group({
      old: ['', Validators.required],
      new: ['', Validators.required],
      confirm: ['', Validators.required],
    })

    this.passwordForm.get('new')?.valueChanges.subscribe((password) => {
      this.checkPasswordRequirements(password);
    });

    this.store.select(selectCurrentUserCompany).subscribe(company => {
      this.subdomain = company?.tenant.Subdomain || ''
    })

    this.store.select(selectCompanyTwoFactorConfig).subscribe(twofa => {
      this.companytwofa = twofa?.options || 0
    })

    this.store.select(selectCurrentUserProfile).subscribe(user => {
      this.currentUserName = user?.FirstName || '' + user?.LastName
      this.userEmail = user?.Email || ''
      this.phoneNumber = user?.PhoneNumber || ''
      this.isTwoFact = user?.IsTwoFactorEnabled || false
      this.usertwoFact = user?.IsTwoFactorEnabled || false
      this.option = user?._2FAOptions || 0
    })
  }

  filterList(param: string) {
    this.activeFilterParam = param;
  }

  changePassword() {
    if (this.checkPass()) {
      return
    }

    if (this.passwordRequirements.find(e => !e.isValid)) {
      this.codeError = 'Password does not meet all requirements.'
    }

    let load = {
      CurrentPassword: this.passwordForm.get('old')?.value,
      NewPassword: this.passwordForm.get('new')?.value,
      ComfirmNewPassword: this.passwordForm.get('confirm')?.value
    }

    this.codeError = '';
    this.loading = true

    this.auth$.changePassword(load).subscribe({
      next: res => {
        this.loading = false
        this.toastr.success(res.ResponseMessage, 'Success')
        this.auth$.logout()
        // this.dialogref.close()
      }, error: err => {
        this.loading = false
        this.toastr.error(err.error.ResponseMessage || 'Error Changing Password', 'Error')
      }
    })
  }

  checkPass() {
    let val1 = this.passwordForm.get('new')?.value
    let val2 = this.passwordForm.get('confirm')?.value

    if (val1 != val2) {
      this.codeError = 'Password does not match.'
    }
    if (this.codeError) return true
    else return false
  }

  checkPasswordRequirements(password: string) {
    const regexes = {
      minLength: /.{8,}/,
      uppercase: /[A-Z]/,
      lowercase: /[a-z]/,
      number: /[0-9]/,
      specialChar: /[!@#$%^&*(),.?":{}|<>-]/,
    };

    this.passwordRequirements[0].isValid = regexes.minLength.test(password);
    this.passwordRequirements[1].isValid = regexes.uppercase.test(password);
    this.passwordRequirements[2].isValid = regexes.lowercase.test(password);
    this.passwordRequirements[3].isValid = regexes.number.test(password);
    this.passwordRequirements[4].isValid = regexes.specialChar.test(password);
    this.passwordRequirements[5].isValid = !this.currentUserName.toLowerCase().includes(password);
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

  // check and disable 2Fa
  check2fa() {
    if(!this.isTwoFact) {
      this.auth$.disableTwoFA().subscribe({
        next: (res) => {
          this.toastr.info(res.ResponseMessage, 'Success')
          this.usertwoFact = false
        }, error: (err) => {
          this.toastr.error("Something went wrong, please try again later", 'Error')
        }
      })
    }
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
}
