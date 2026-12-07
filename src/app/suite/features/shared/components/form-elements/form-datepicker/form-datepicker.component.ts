import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../../models/form/field-config';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'form-datepicker',
  templateUrl: './form-datepicker.component.html',
  styleUrls: ['./form-datepicker.component.scss']
})
export class FormDatepickerComponent {
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() iconLeft: Boolean = false;
  @Input() hint: Boolean = false;
  @Input() enablePast: Boolean = false;
  @Input() removeMargin: Boolean = false;

  @Output() fieldValue = new EventEmitter();
  today: any = new Date()

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Input() myDateValue: any = new Date();
  @Input() startDate: any = new Date();
  @Input() dateString!: string | null;

  constructor(private toastr: ToastrService){
  }

  ngAfterViewInit() {
    if (this.config.value) {
      this.dateString = moment(this.config.value).format("DD/MM/YYYY");
    }
  }
  exportValue(value: Date) {
    if (this.isGrouped && this.startDate) {
      this.verifyEndDate(value)
      return
    }
    this.fieldValue.emit(value)
  }

  verifyEndDate(value: Date){

    // allow past dates if enablePast is true
    if (this.enablePast && moment(value).isBefore(moment(this.startDate))) {
      this.fieldValue.emit(value)
    }
    
    // do not allow past dates if enablePast is false
    else if (moment(value).isBefore(moment(this.startDate))) {
      this.toastr.info('You cannot select past dates');
      const endDate = moment(this.startDate).add(30, 'm').toDate();
      this.myDateValue = endDate;
      this.fieldValue.emit(endDate);
      if (this.dateString) {
        this.dateString = this.myDateValue.toString();
      }
    } else{
      this.fieldValue.emit(value)
    }
  }
}
