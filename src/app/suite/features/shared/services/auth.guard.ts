import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean {
    // Add your logic to check the kyc status or any other conditions here
    // For example, you can use a service or an authentication state.
    let company = JSON.parse(localStorage.getItem('loginuser') || '')
    //  console.log(company)
    let isKyc= company.UserKycInfo.doesKycExist
    // const kyc = true; // Set the kyc value here (true or false)

    // if (isKyc) {
    //   // If kyc is true, navigate to '/jobPays/account'
    //   this.router.navigate(['/suite/pkg/jobpays/weavr/passcode-creation'])
    // //   this.router.navigate(['/jobPays/account']);
    //   return false; // Prevent navigation to '/jobPays'
    // } else {
    //   return true; // Allow navigation to '/jobPays'
    // }

    return true;
  }
}

