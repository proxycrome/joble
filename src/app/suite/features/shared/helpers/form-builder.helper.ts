import { FormViewerOption } from '../models/form';

export const normalizeFormBuilderOption = (question: FormViewerOption) => {
  let options = question.Options || '';
  if (options) {
    try {
      options = JSON.parse(options);
    } catch (error) {
      console.log(error);
    }
  }

  const uiOptions = options
    .split('[:COMMA:]')
    .filter((option) => !!option)
    .map((option, index) => ({
      label: option,
      id: index,
    }));

  return {
    Id: question.Id,
    QuestionType: question.QuestionType,
    CustomQuestion: question.Question,
    Options: question.Options,
    uiOptions,
  };
};

export const normalizeFormBuilderOptions = (questions: FormViewerOption[]) => {
  questions = questions || [];

  return questions.map(normalizeFormBuilderOption);
};
