import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ErrorService {
  // Client-side error handling
  getClientErrorMessage(error: Error): string {
    return error.message ? error.message : error.toString();
  }

  // Server-side error handling
  getServerErrorMessage(error: HttpErrorResponse): string {
    return navigator.onLine ? error.message : 'No Internet Connection';
  }

  // Detailed error parsing
  parseHttpError(error: HttpErrorResponse): {
    status: number;
    message: string;
    details?: any;
  } {
    let errorMessage = 'Unknown error';
    let errorDetails;

    if (error.error instanceof ErrorEvent) {
      // Client-side errors
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side errors
      switch (error.status) {
        case 400:
          errorMessage = 'Bad Request: The request was invalid';
          break;
        case 401:
          errorMessage = 'Unauthorized: Authentication is required';
          break;
        case 403:
          errorMessage = 'Forbidden: You do not have permission';
          break;
        case 404:
          errorMessage = 'Not Found: The requested resource does not exist';
          break;
        case 422:
          errorMessage = 'Validation Error: The data provided is invalid';
          errorDetails = error.error;
          break;
        case 500:
          errorMessage = 'Server Error: An internal server error occurred';
          break;
        default:
          errorMessage = `HTTP Error ${error.status}: ${error.statusText}`;
      }
    }

    return {
      status: error.status,
      message: errorMessage,
      details: errorDetails || error.error
    };
  }

  // Validation Error Handling
  extractValidationErrors(error: HttpErrorResponse): Record<string, string[]> {
    if (error.status === 422 && error.error && error.error.errors) {
      return error.error.errors;
    }
    return {};
  }
}
