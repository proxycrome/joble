import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilderTypes } from '../../../models/form';

interface CustomFormField {
  type: string;
  label: string;
  options: {
    id: number;
    label: string;
  }[];
}

const COMMA = '[:COMMA:]';

@Component({
  selector: 'app-form-builder',
  templateUrl: './form-builder.component.html',
  styleUrls: ['./form-builder.component.scss'],
})
export class FormBuilderComponent {
  @Input() formFields: any[] = [];
  @Output() customValue: EventEmitter<any> = new EventEmitter<any>();

  formTypes = [
    { id: FormBuilderTypes.ShortText, value: 'Short Text' },
    { id: FormBuilderTypes.Paragraph, value: 'Paragraph' },
    // { id: 'checkbox', value: 'Checkbox' },
    { id: FormBuilderTypes.Radio, value: 'Radio' },
    { id: FormBuilderTypes.Select, value: 'Select' },
  ];
  newField: any = {
    uiOptions: [],
  };
  FormBuilderTypes = FormBuilderTypes;

  constructor() {}

  ngOnInit() {
    console.log(this.formFields);
    if (this.formFields.length === 0) {
      this.addField();
    }
  }
  addField() {
    this.formFields.push({
      QuestionType: FormBuilderTypes.ShortText,
      CustomQuestion: 'Question Field',
    });
    this.customValue.next(this.formFields);
  }

  updateFormValue(field: any, value: string | number | boolean) {
    this.formFields[field].CustomQuestion = value;
    this.customValue.next(this.formFields);
  }

  selectFormOption(id: any, value: any) {
    this.formFields[id] = {
      QuestionType: value.target.value,
      CustomQuestion: this.formFields[id].CustomQuestion ?? '',
    };
    if (
      value.target.value !== FormBuilderTypes.ShortText ||
      value.target.value !== FormBuilderTypes.Paragraph
    ) {
      const optionLength = this.formFields[id]['uiOptions']?.length;
      this.formFields[id]['uiOptions'] = [
        { id: optionLength ? optionLength + 1 : 1, label: 'Option 1' },
      ];
      this.formFields[id]['Options'] = ''; //JSON.stringify(['Option 1']);
    }
    this.customValue.next(this.formFields);
  }

  updateFormOptionValue(
    parentId: any,
    field: number,
    label: string | number | boolean
  ) {
    if (label) {
      const type = this.formFields[parentId].QuestionType;
      this.formFields[parentId]['uiOptions'][field].label = label;
      if (
        type === FormBuilderTypes.ShortText ||
        type === FormBuilderTypes.Paragraph
      ) {
        this.formFields[parentId]['Options'] = null;
        this.formFields[parentId]['uiOptions'] = [];
      } else {
        this.formFields[parentId]['Options'] = JSON.stringify(
          Array.from(
            this.formFields[parentId]['uiOptions'],
            (e: any) => e.label
          ).join(COMMA)
        );
      }

      this.customValue.next(this.formFields);
    }
  }

  getOptionValue(i: number) {
    if (i == 0) {
      return 'Option 1';
    }
    const option = this.newField?.uiOptions?.find(
      (obj: any) => obj.id === i + 1
    );
    if (option && option.label) {
      return option?.label;
    }

    return '';
  }

  addOption(id: number, parentID: number) {
    if (this.formFields[parentID]?.uiOptions?.length == id) {
      this.formFields[parentID]['uiOptions'].push(
        // {id: id + 1, label: `Option ${id + 1}`}
        { id: id + 1, label: `` }
      );
    }
  }

  removeOption(id: number, parentID: number) {
    const options = (
      JSON.parse(this.formFields[parentID]['Options']) ?? ''
    ).split(COMMA);
    this.formFields[parentID]['uiOptions'].splice(id, 1);
    options.splice(id, 1);
    this.formFields[parentID]['Options'] = JSON.stringify(options.join(COMMA));
  }

  removeField(i: number) {
    console.log(this.formFields);

    this.formFields.splice(i, 1);
    this.customValue.next(this.formFields);
  }
}
