import { Component, Input, OnInit } from '@angular/core';
import { NgFor, NgSwitch, NgSwitchCase } from '@angular/common';
import {
  FormBuilderOption,
  FormBuilderTypes,
  FormViewerOption,
} from '../../../models/form';
import { normalizeFormBuilderOption } from '../../../helpers/form-builder.helper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  MatRadioButton,
  MatRadioGroup,
  MatRadioModule,
} from '@angular/material/radio';
import { FirstLetterCapitalizePipe } from '../../../pipes/first-letter-capitalize.pipe';
import { FirstLetterCapitalizeDirective } from '../../../directives/first-letter-capitalize.directive';

@Component({
  selector: 'app-form-viewer',
  standalone: true,
  imports: [
    NgSwitch,
    NgSwitchCase,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    NgFor,
    MatSelectModule,
    FirstLetterCapitalizePipe,
    FirstLetterCapitalizeDirective,
  ],
  templateUrl: './form-viewer.component.html',
  styleUrls: ['./form-viewer.component.scss'],
})
export class FormViewerComponent implements OnInit {
  @Input() config?: FormViewerOption;
  @Input() data?: FormBuilderOption;
  @Input() inputControl = new FormControl('');
  @Input() inputGroup = new FormGroup({
    CustomQuestionId: new FormControl(''),
    Question: new FormControl(''),
    Answer: new FormControl(''),
  });

  public viewConfig: FormBuilderOption = {} as any;

  ngOnInit(): void {
    if (this.config) {
      this.viewConfig = normalizeFormBuilderOption(this.config);
    } else {
      this.viewConfig = this.data ?? this.viewConfig;
    }

    this.inputGroup.patchValue({
      CustomQuestionId: this.viewConfig.Id,
      Question: this.viewConfig.CustomQuestion,
    });
  }

  public FormBuilderTypes = FormBuilderTypes;

  get options() {
    return this.viewConfig.uiOptions ?? [];
  }

  get question() {
    return this.viewConfig.CustomQuestion ?? '';
  }
}
