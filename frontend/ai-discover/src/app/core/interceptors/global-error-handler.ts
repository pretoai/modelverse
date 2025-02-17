import { ErrorHandler, Injectable, Injector } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { LoggingService } from '../services/logging.service';
import { ErrorService } from '../services/error.service';
import { NotificationService } from '../services/notification.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private injector: Injector) {}

  handleError(error: Error | HttpErrorResponse) {
    const loggingService = this.injector.get(LoggingService);
    const errorService = this.injector.get(ErrorService);
    const notificationService = this.injector.get(NotificationService);

    let errorMessage: string;
    let errorDetails: any;

    // Differentiate between client and server errors
    if (error instanceof HttpErrorResponse) {
      // Server error
      errorMessage = errorService.getServerErrorMessage(error);
      errorDetails = {
        status: error.status,
        statusText: error.statusText,
        url: error.url
      };

      // Handle specific HTTP status codes
      switch (error.status) {
        case 401: // Unauthorized
          notificationService.showError('Authentication failed. Please log in again.');
          break;
        case 403: // Forbidden
          notificationService.showError('You do not have permission to access this resource.');
          break;
        case 404: // Not Found
          notificationService.showError('The requested resource could not be found.');
          break;
        case 500: // Internal Server Error
          notificationService.showError('A server error occurred. Please try again later.');
          break;
      }
    } else {
      // Client-side error
      errorMessage = errorService.getClientErrorMessage(error);
      errorDetails = {
        name: error.name,
        message: error.message,
        stack: error.stack
      };
    }

    // Log the error
    loggingService.logError({
      message: errorMessage,
      details: errorDetails,
      level: 'ERROR'
    });

    // Optionally rethrow the error
    console.error(error);
  }
}
