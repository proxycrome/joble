import { AbstractControl, ValidatorFn } from '@angular/forms';

export function minWordsValidator(minWords: number): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const value = control.value || '';

    if (!value) {
      return { minWords: { requiredWords: minWords, actualWords: 0 } };
    }

    const words = value.trim().split(/\s+/).length;
    return words < minWords
      ? { minWords: { requiredWords: minWords, actualWords: words } }
      : null;
  };
}
