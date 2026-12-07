import { COMMA, ENTER } from '@angular/cdk/keycodes';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  inject,
} from '@angular/core';
import { FieldConfig } from '../../models/form/field-config';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { FormControl } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatChipInputEvent } from '@angular/material/chips';
import { Observable, startWith, map, of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-input-mat-chips',
  templateUrl: './input-mat-chips.component.html',
  styleUrls: ['./input-mat-chips.component.scss'],
})
export class InputMatChipsComponent implements OnInit {
  @ViewChild('inputField') inputField: ElementRef = new ElementRef({});
  @Input() config: FieldConfig = {};
  @Input() isGrouped: Boolean = false;
  @Input() selectedMembers: any;
  options: any;
  separatorKeysCodes: number[] = [ENTER, COMMA];
  selectedOption: any = [];
  inputControl = new FormControl('Click Here to Start');
  addingParticipant!: boolean;
  @Output() fieldValue = new EventEmitter();
  announcer = inject(LiveAnnouncer);
  tenantMembers$!: Observable<any>;
  constructor(private toastr: ToastrService) {}

  ngOnInit(): void {
    this.options = this.config.options;
    this.inputControl.valueChanges
      .pipe(
        startWith(null),
        map((option: any | null) =>
          option
            ? this._filter(option)
            : this.config.options?.filter(
                (e: any) => !this.selectedOption.some((i: any) => i.id === e.id)
              )
        )
      )
      .subscribe((res) => {
        this.options = res;
      });
  }

  ngAfterViewInit() {
    // Add previous selection on init
    let selectedTeams!: any;
    if (this.selectedMembers?.length > 0) {
      function generateObject(member: any) {
        const data = member.isExternalMember
          ? {
              name: member?.id,
              email: member?.id,
              value: member?.id,
              id: member?.id,
              isExternalMember: true,
            }
          : { value: member?.name, id: member?.email };
        return data;
      }

      selectedTeams = Array.from(this.selectedMembers, (e: any) =>
        generateObject(e)
      );
      this.selectedOption = selectedTeams;
      this.options = this.options.filter(
        (e: any) => !Array.from(selectedTeams, (e: any) => e?.id).includes(e.id)
      );
    }
  }

  addTypedDate(e: any) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/g.test(e.target?.value)) {
      const value: string = e.target?.value;
      const data: MatChipInputEvent = { value, input: e, chipInput: e };
      this.add(data);
      this.setForm();
    }
    this.setForm();
  }

  add(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    // Add external member
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/g.test(value)) {
      this.toastr.info('Kindly enter a valid Email');
      return;
    }

    if (this.selectedOption.some((item: any) => item.id === value)) {
      this.toastr.info('This Email is not unique');
      return;
    }

    if (value) {
      this.selectedOption.push({
        name: value,
        email: value,
        value,
        id: value,
        isExternalMember: true,
      });
      this.fieldValue.emit(this.selectedOption);
    }
    // Clear the input value
    event.chipInput!.clear();

    this.inputControl.setValue(null);
  }

  remove(email: string): void {
    const index = this.selectedOption.findIndex(
      (item: any) => item.id === email
    );

    if (index >= 0) {
      const option = this.selectedOption[index];
      this.selectedOption.splice(index, 1);
      this.options = this.config.options?.filter(
        (e: any) => !this.selectedOption.some((i: any) => i.id === e.id)
      );
      this.announcer.announce(`Removed ${option?.value}`);
      this.fieldValue.emit(this.selectedOption);
      this.setForm();
    }
  }

  selected(event: MatAutocompleteSelectedEvent): void {
    const member = this.options.find((e: any) =>
      event.option.viewValue.includes(e.id)
    );
    this.options = this.options.filter(
      (e: any) => !event.option.viewValue.includes(e.id)
    );
    this.selectedOption.push(member);
    this.inputField.nativeElement.value = '';
    this.inputControl.setValue(null);
    this.fieldValue.emit(this.selectedOption);
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.config.options!.filter((option) =>
      (option?.value + ' (' + option?.id + ')')
        .toLowerCase()
        .includes(filterValue)
    );
  }

  resetForm() {
    this.inputControl.patchValue('');
  }

  setForm() {
    this.inputControl.reset();
    this.inputControl.patchValue('Click Here to Start');
  }
}
