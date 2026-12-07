import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../models/form/field-config';

@Component({
  selector: 'graph-date',
  templateUrl: './graph-date.component.html',
  styleUrls: ['./graph-date.component.scss']
})
export class GraphDateComponent {
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() hasBorder: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() iconLeft: Boolean = true;
  @Input() placement: 'bottom' | 'left' | 'right' | 'top' = 'bottom';  

  @Output() fieldValue = new EventEmitter();

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  maxDate = new Date();
  minDate = new Date();
  bsRangeValue: Date[];

  constructor() {
    this.minDate.setDate(this.minDate.getDate() - 1);
    this.maxDate.setDate(this.maxDate.getDate() + 7);    
    this.bsRangeValue = [this.minDate, this.maxDate];
  }

  ngOnInit(): void {
    if (this.config.value) {
      this.minDate = this.config.value[0];
      this.maxDate = this.config.value[1];
      this.bsRangeValue = [this.minDate, this.maxDate];
    }
  }

  exportValue(value: Date) {
    this.fieldValue.emit(value)
  }
}
