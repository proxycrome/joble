export enum FormBuilderTypes {
  Select,
  Radio,
  Checkbox,
  Paragraph,
  ShortText,
}

export interface FormBuilderOption {
  Id?: string;
  QuestionType: FormBuilderTypes;
  CustomQuestion: string;
  Options?: string;
  uiOptions?: { label: string; id: number }[];
}

export interface FormViewerOption {
  Id?: string;
  QuestionType: FormBuilderTypes;
  Question: string;
  Options?: string;
}
