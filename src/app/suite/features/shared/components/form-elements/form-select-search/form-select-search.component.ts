import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../../models/form/field-config';

@Component({
  selector: 'form-select-search',
  templateUrl: './form-select-search.component.html',
  styleUrls: ['./form-select-search.component.scss'],
})
export class FormSelectSearchComponent {
  @ViewChild('inputField') inputField: ElementRef = new ElementRef({});
  @ViewChild('searchBox') search: ElementRef = new ElementRef({});
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() showCount: number = 100;
  @Input() disabled: number = 7;
  @Input() notInitialised: boolean = false;
  @Input() isUpdateForm: boolean = false;
  @Input() readonly = false;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Output() fieldValue = new EventEmitter();
  @Output() fieldObject = new EventEmitter();
  //@Output() fieldParam = new EventEmitter();

  selectedOption: any = {};
  showOptions = false;
  copyOptions: any = [];

  cachedSearchTerm = '';

  inputControl = new FormControl('');

  constructor() {}

  ngOnInit() {
    if (
      this.isUpdateForm &&
      !this.config?.options?.some((el) => el.value == this.config.value)
    ) {
      this.config?.options?.unshift({
        id: this.config.value,
        value: `${this.config.value} mins`,
      });
    }
    if (this.config?.options?.length) {
      const optionIndex = this.config?.options?.findIndex(
        (el) => el.id == this.config.value
      );
      this.selectedOption = this.notInitialised
        ? {}
        : optionIndex
        ? this.config?.options[optionIndex]
        : this.config?.options[0];
      const opt = this.reduceSelectedOptionsLength(this.selectedOption?.value);
      this.inputControl.patchValue(opt);
      this.exportValue(this.selectedOption?.value);
      this.updateSelectValue(this.selectedOption);
      this.resetOptions();
    }
  }

  ngAfterViewInit(): void {}

  exportValue(value: string) {
    this.fieldValue.emit(value);
  }

  updateSelectValue(option: any) {
    this.selectedOption = option;
    const opt = this.reduceSelectedOptionsLength(option?.value);
    this.inputControl.patchValue(opt);
    this.exportValue(option?.value);
    this.fieldObject.emit(option);

    if (this.showOptions) {
      this.toggleSelect();
    }

    if (!this.showOptions) this.search.nativeElement.value = '';
  }

  toggleSelect() {
    this.showOptions = !this.showOptions;
    this.resetOptions();
  }

  closeOnly() {
    this.showOptions = false;
  }

  searchTags($searchTerm: string) {
    this.resetOptions();
    this.cachedSearchTerm = $searchTerm;

    if (Array.isArray(this.copyOptions) && $searchTerm) {
      this.copyOptions = this.copyOptions.filter((o: any) =>
        o.value.toLowerCase().includes($searchTerm.toLowerCase())
      );
    }
  }

  resetOptions() {
    this.copyOptions = this.config.options?.map((option) => ({
      id: option.id,
      value: option.value,
    }));
  }

  reduceSelectedOptionsLength(selectedOption: string): string {
    const maxLength = 16;
    if (selectedOption?.length > maxLength) {
      return selectedOption?.slice(0, maxLength) + '...';
    }
    return selectedOption;
  }
}
