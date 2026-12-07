import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatPillConfig } from '../../../models/form/field-config';

@Component({
  selector: 'mat-form-pills',
  templateUrl: './mat-form-pills.component.html',
  styleUrls: ['./mat-form-pills.component.scss']
})
export class MatFormPillsComponent {
  @Input() config: MatPillConfig = {
    multiple: true
  };
  @Input() search: boolean = true;

  @Output() selectedValue: EventEmitter<any> = new EventEmitter<any>();

  selectOption(pill: string){
    if(this.config.value?.includes(pill)){
      this.config.value?.splice(this.config.value.indexOf(pill), 1)
      this.selectedValue.emit(this.config.value)
    }else{
      this.config.value?.push(pill)
      this.selectedValue.emit(this.config.value)
    }
  }

  selectOptionSingle(pill: string){
    if(this.config.value == pill){
      this.config.value = ''
      this.selectedValue.emit('')
      return
    }
    this.config.value = pill
    this.selectedValue.emit(this.config.value)
  }

  isSelected(pill: string){
    if(this.config.value?.includes(pill)){
      return true
    } return false
  }
}
