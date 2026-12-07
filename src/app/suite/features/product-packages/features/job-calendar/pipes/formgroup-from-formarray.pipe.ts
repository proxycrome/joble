import { Pipe, PipeTransform } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';

@Pipe({
  name: 'formgroupFromFormarray',
})
export class FormgroupFromFormarrayPipe implements PipeTransform {
  transform(formArray: FormArray, index: number) {
    return formArray.at(index) as FormGroup;
  }
}

@Pipe({
  name: 'timesFormArray',
})
export class TimesFormArray implements PipeTransform {
  transform(formGroup: FormGroup) {
    return formGroup.get('times') as FormArray;
  }
}
