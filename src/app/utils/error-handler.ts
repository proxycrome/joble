export const errorHandler = (error: any) => {

  let errData = error.error;
  let message = errData?.message || errData?.ResponseMessage || error?.message;

  let validationError = errData?.errors;
  if(validationError && Object.keys(validationError).length) {
    let keys = Object.keys(validationError);
    message = validationError[keys[0]][0];
  }

  //
  return message || 'Operation not succeeded';
}
