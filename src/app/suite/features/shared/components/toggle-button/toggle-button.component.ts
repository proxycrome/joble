import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Optional,
  Output,
} from '@angular/core';
import { FormControl, ControlContainer } from '@angular/forms';

/**
 * @param T reps value type
 * A label-value interface
 * Can be also used for key-value where key will become label
 */
export interface IKeyValue<T = unknown> {
  label: string;
  value: T;
  description?: string;
}

@Component({
  selector: 'app-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrls: ['./toggle-button.component.scss'],
})
export class ToggleButtonComponent implements OnInit {
  @Output() valueEmitter = new EventEmitter();
  @Input() buttonValues: IKeyValue<any>[] = [];
  @Input() controlName!: string;

  /**
   * 0 based index
   */
  @Input() selectedIndex = 0;

  formControl!: FormControl;

  constructor(@Optional() private controlContainer: ControlContainer) {}

  ngOnInit(): void {
    if (this.controlName && this.controlContainer) {
      this.formControl = this.controlContainer.control?.get(
        this.controlName
      ) as FormControl;
      const initialSelectedIndex = this.buttonValues.findIndex(
        (rec) => rec.value == this.formControl.value
      );
      this.selectedIndex = initialSelectedIndex > -1 ? initialSelectedIndex : 0;
    }
  }

  setSelectedValues(item: IKeyValue<any>, index: number) {
    const { value } = item;
    this.selectedIndex = index;
    this.valueEmitter.emit(value);

    if (this.controlName) {
      this.formControl.setValue(value);
    }
  }
}
