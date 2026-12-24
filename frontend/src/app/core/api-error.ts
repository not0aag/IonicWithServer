import { HttpErrorResponse } from '@angular/common/http';

import type { ApiErrorBody } from './models';

export function readApiError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as ApiErrorBody | string | null;
    if (typeof body === 'string' && body.trim()) {
      return body;
    }
    if (body && typeof body === 'object') {
      if (body.error?.details?.length) {
        return body.error.details.map((detail) => detail.message).join(' ');
      }
      if (body.error?.message) {
        return body.error.message;
      }
      if (body.message) {
        return body.message;
      }
    }
    if (error.status === 0) {
      return 'Unable to reach the store API. Check your connection and try again.';
    }
  }
  return fallback;
}
