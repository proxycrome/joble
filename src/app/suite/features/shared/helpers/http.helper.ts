import { HttpErrorResponse } from '@angular/common/http';

export const httpErrorMessage = (error: HttpErrorResponse): string => {
  const errorText = error.statusText;
  return (
    (typeof error.error === 'string'
      ? error?.error ?? errorText
      : error?.error?.message ??
        error?.error?.ResponseMessage ??
        error?.error?.responseMessage ??
        error?.error?.data ??
        error?.error?.error ??
        errorText) || ''
  );
};
