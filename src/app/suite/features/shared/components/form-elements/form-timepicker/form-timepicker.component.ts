import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChange,
} from '@angular/core';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../../models/form/field-config';
import * as moment from 'moment';

@Component({
  selector: 'form-timepicker',
  templateUrl: './form-timepicker.component.html',
  styleUrls: ['./form-timepicker.component.scss'],
})
export class FormTimepickerComponent {
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() iconLeft: Boolean = false;
  @Input() min?: Date;
  @Input() max?: Date;

  @Output() fieldValue = new EventEmitter();
  isValid = true;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Input() myTime: Date = new Date();

  date = this.roundTimeQuarterHour(new Date());

  showTime = false;

  ngOnInit(): void {
    // if(this.myTime) this.myTime = this.roundTimeQuarterHour(this.myTime)
  }

  exportValue() {
    this.fieldValue.emit(this.myTime);
  }

  roundTimeQuarterHour(time: any) {
    var timeToReturn = new Date(time);

    timeToReturn.setMilliseconds(
      Math.round(timeToReturn.getMilliseconds() / 1000) * 1000
    );
    timeToReturn.setSeconds(Math.round(timeToReturn.getSeconds() / 60) * 60);
    timeToReturn.setMinutes(Math.round(timeToReturn.getMinutes() / 15) * 15);
    return timeToReturn;
  }

  validate(value: boolean) {
    this.isValid = value;
  }
}
