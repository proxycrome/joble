import { FormGroup } from '@angular/forms';
import { FieldConfig } from './field-config';

export interface Field {
  config: FieldConfig;
  groupLabel: String;
  isGrouped: Boolean;
  isEven: Boolean;
}
