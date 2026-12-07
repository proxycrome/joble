import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent {

  passwordForm!: FormGroup;
  codeError: string = '';
  loading: boolean = false;

  constructor(private fb: FormBuilder, private auth$: AuthService, private dialogref: MatDialogRef<ResetPasswordComponent>, private toastr: ToastrService){
    this.passwordForm = this.fb.group({
      old: ['', Validators.required],
      new: ['', Validators.required],
      confirm: ['', Validators.required],
    })
  }

  changePassword(){
    if(this.checkPass()){
      return
    }

    let load = {
      CurrentPassword: this.passwordForm.get('old')?.value,
      NewPassword: this.passwordForm.get('new')?.value,
      ComfirmNewPassword: this.passwordForm.get('confirm')?.value
    }

    this.loading = true
    this.auth$.changePassword(load).subscribe({
      next: res => {
        this.loading = false
        this.toastr.success(res.ResponseMessage, 'Success')
        this.auth$.logout()
        this.dialogref.close()
      }, error: err => {
        this.loading = false
        this.toastr.error(err.error.ResponseMessage || 'Error Changing Password', 'Error')
      }
    })
  }

  checkPass(){
    let val1 = this.passwordForm.get('new')?.value
    let val2 = this.passwordForm.get('confirm')?.value

    if(val1 != val2){
      this.codeError = 'Password does not match.'
    }
    if(this.codeError) return true
    else return false
  }
}
