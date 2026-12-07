import { Pipe, PipeTransform } from '@angular/core';
import { ValidationErrors } from '@angular/forms';

@Pipe({
  name: 'getFormError',
})
export class GetFormErrorPipe implements PipeTransform {
  transform(
    errors: ValidationErrors | null | undefined,
    errorName: string,
    message?: string
  ): unknown {
    if (!errors) {
      return null;
    }

    return errors.hasOwnProperty(errorName) ? (message ? message : true) : null;
  }
}
