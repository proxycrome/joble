import { Injectable } from '@angular/core';
import { AbstractControl, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class CustomvalidationService {

 patternValidator(): ValidatorFn {
   return (control: AbstractControl): { [key: string]: any } => {
     if(!control.value) {
      //  return null;
     }
      const regex = new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])');
      const valid = regex.test(control.value);
      return valid ? {} : { invalidPassword: true };
   }
 }
}
