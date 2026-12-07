import { Component, OnInit } from '@angular/core';
import { AiOnboardingService } from '../../services/ai-onboarding.service';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import * as aiActions from '@store/ai-avatar.store';
import { Observable, Subject, take, takeUntil, tap } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import {
  EmailSettingsRequest,
  EmailSettings,
} from 'src/app/suite/features/shared/models/ai-models/email-settings';
import * as authActions from '@store/auth.store';
import { AvatarCharacterModel } from '../../models/ai-models/avatar-character';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { SuccessfulDomainVerifficationComponent } from '../../modals/successful-domain-veriffication/successful-domain-veriffication.component';
import { httpErrorMessage } from '../../helpers/http.helper';

@Component({
  selector: 'app-email-setting',
  templateUrl: './email-setting.component.html',
  styleUrls: ['./email-setting.component.scss'],
})
export class EmailSettingComponent implements OnInit {
  NoEmailWorkspace: boolean = false;
  currentCustomizationStep: number = 2;
  email!: string;
  requireEmail = Validators.required;
  emailSettingsForm: EmailSettingsRequest = {
    enable_email_assistant: false,
    active_mailing_command: false,
    copy_admin: false,
    email_address: '',
    forward_email: false,
    forward_to_email_address: '',
    ai_email_signature: '',
    notify_workspace_events: false,
  };
  updated$!: Observable<any>;
  hasError$!: Observable<any>;
  private unsubscribe: Subject<void> = new Subject();
  userCompany: any;
  subDomain!: string;
  emailExists!: boolean;
  emailIsEmpty!: string;
  forwardToEMail!: string;
  isLoading!: boolean;
  emailSettings!: EmailSettings;
  emailExtension: string = 'ai';
  avatarCharacter!: AvatarCharacterModel | null;
  userId!: string;
  isCheckingDomain: boolean = false;
  currentStep!: number;
  isSendingVerification: boolean = false;

  constructor(
    private aiOnboardingService: AiOnboardingService,
    private fb: FormBuilder,
    private toastr: ToastrService,
    private store$: Store,
    private actions$: Actions,
    private dialog: MatDialog
  ) {
    this.aiOnboardingService.customizationStepChanged$.subscribe(
      (step: number) => {
        this.currentCustomizationStep = step;
      }
    );
    this.store$
      .select(authActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((userCompany: any) => {
        this.userCompany = userCompany;
        this.subDomain = userCompany.tenant.Subdomain;
        console.log(this.userCompany.tenant, 'tenant');
      });
    this.store$
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });
    this.store$
      .select(authActions.selectCurrentUserId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((userId: any) => {
        this.userId = userId;
      });
  }

  ngOnInit() {
    this.checkVerifyDomain();
    this.getEmailSettings();
  }

  next(): void {
    this.currentCustomizationStep++;
    this.aiOnboardingService.changeCustomizationStep(
      this.currentCustomizationStep
    );
  }

  previous() {
    this.currentCustomizationStep--;
    this.aiOnboardingService.changeCustomizationStep(
      this.currentCustomizationStep
    );
  }

  verifyEmail() {
    const email =
      this.email + '.' + this.emailExtension + '@' + this.subDomain + '.com';
    this.isLoading = true;
    this.aiOnboardingService.verifyEmailAddress(email).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.emailExists = res.email_used;
        if (!this.emailExists) {
          this.saveEmailSettings(this.emailSettingsForm);
        } else {
          this.toastr.info('Email already exists');
        }
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.toastr.error(
          err?.error?.ResponseMessage || 'Email verification failed'
        );
      },
    });
  }

  saveEmailSettings(emailSettings: EmailSettingsRequest) {
    this.emailIsEmpty = '';
    this.forwardToEMail = '';
    emailSettings.email_address =
      this.email + '.' + this.emailExtension + '@' + this.subDomain + '.com';
    this.isLoading = true;
    this.aiOnboardingService
      .createOrUpdateEmailSettings(emailSettings)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.toastr.success('Email Created successfully', 'Success!');
            this.isLoading = false;
            this.getEmailSettings();
            this.next();
          } else {
            this.toastr.error(res.message);
            this.isLoading = false;
          }
        },
        error: (err: HttpErrorResponse) => {
          this.isLoading = false;
          this.toastr.error(
            err?.error?.ResponseMessage || 'Email Creation failed',
            'Email Creation Failed'
          );
        },
      });
  }

  creatEmailSettings() {
    if (!this.email) {
      this.emailIsEmpty = 'Email cannot be empty';
      return;
    } else if (
      this.emailSettingsForm.forward_email &&
      this.emailSettingsForm.forward_to_email_address == ''
    ) {
      this.forwardToEMail = 'Please provide a valid forward email address';
      return;
    } else {
      this.saveEmailSettings(this.emailSettingsForm);
    }
  }
  getEmailSettings() {
    this.aiOnboardingService.getEmailSettings().subscribe({
      next: (res) => {
        this.emailSettings = res.settings;
        this.mapEmailForm(this.emailSettings);
      },
      error: (err: HttpErrorResponse) => {
        // this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  mapEmailForm(email: EmailSettings) {
    this.emailSettingsForm = {
      enable_email_assistant: email.is_active ?? false,
      active_mailing_command: email.active_mailing_command ?? false,
      copy_admin: email.copy_admin ?? false,
      email_address: email.email_address ?? '',
      forward_email: email.forward_email ?? false,
      forward_to_email_address: email.forward_to_email_address ?? '',
      ai_email_signature: email.signature ?? '',
      notify_workspace_events: false,
    };
    this.email = this.extractUsername(this.emailSettingsForm.email_address);
  }

  extractUsername(email: any): any {
    if (email) {
      return email.split('.ai')[0];
    }
  }

  checkVerifyDomain() {
    this.isCheckingDomain = true;
    this.aiOnboardingService
      .checkVerifyDomain(
        this.userCompany.tenant.Subdomain,
        this.userCompany.tenant.Id
      )
      .subscribe({
        next: (res) => {
          this.isCheckingDomain = false;
          this.NoEmailWorkspace = false;
        },
        error: (err: HttpErrorResponse) => {
          this.isCheckingDomain = false;
          if (err.error?.message?.includes('domain has not been verified')) {
            this.NoEmailWorkspace = true;
          }
          // this.toastr.error(err?.error?.message);
        },
      });
  }

  showSuccessModal() {
    this.dialog
      .open(SuccessfulDomainVerifficationComponent, {
        panelClass: 'successful-domain-verification-modal',
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.skip();
        },
      });
  }

  skip(): void {
    this.currentStep = 0;
    this.aiOnboardingService.changeStep(this.currentStep);
    this.aiOnboardingService.changeCustomizationStep(1);
  }

  sendDomainVerificationRequest() {
    const verificationrequest = {
      TenanId: this.userCompany.tenant.Id,
      // SubDomain: this.userCompany.tenant.Subdomain,
      // LoggedInUserId: this.userId
    };
    this.isSendingVerification = true;
    this.aiOnboardingService
      .domainVerificationRequest(verificationrequest)
      .subscribe({
        next: (res) => {
          this.isSendingVerification = false;
          this.showSuccessModal();
        },
        error: (err: HttpErrorResponse) => {
          this.isSendingVerification = false;
          this.toastr.error(err?.error?.message);
        },
      });
  }
}
