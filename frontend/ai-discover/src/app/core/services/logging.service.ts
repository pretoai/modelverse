import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface LogEntry {
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  timestamp?: Date;
  operation?: string;
  error?: string;
  details?: any;
  user_id?: string;
  context?: {
    url?: string;
    user_agent?: string;
    browser?: string;
    os?: string;
    status?: string;
    timestamp?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class LoggingService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private createLogEntry(entry: Partial<LogEntry>): LogEntry {
    return {
      level: entry.level || 'INFO',
      message: entry.message || '',
      timestamp: entry.timestamp || new Date(),
      operation: entry.operation || 'Unknown',
      error: entry.error,
      details: entry.details,
      user_id: entry.user_id,
      context: {
        ...entry.context,
        timestamp: new Date().toISOString()
      }
    };
  }

  logInfo(entry: Partial<LogEntry>): void {
    const logEntry = this.createLogEntry({ ...entry, level: 'INFO' });
    this.sendLogToServer(logEntry);
    console.log(logEntry);
  }

  logWarn(entry: Partial<LogEntry>): void {
    const logEntry = this.createLogEntry({ ...entry, level: 'WARN' });
    this.sendLogToServer(logEntry);
    console.warn(logEntry);
  }

  logError(entry: Partial<LogEntry>): void {
    const logEntry = this.createLogEntry({ 
      ...entry, 
      level: 'ERROR',
      context: {
        ...entry.context,
        url: window.location.href
      }
    });
    this.sendLogToServer(logEntry);
    console.error(logEntry);
  }

  logDebug(entry: Partial<LogEntry>): void {
    if (!environment.production) {
      const logEntry = this.createLogEntry({ ...entry, level: 'DEBUG' });
      this.sendLogToServer(logEntry);
      console.debug(logEntry);
    }
  }

  private sendLogToServer(logEntry: LogEntry): Observable<any> {
    try {
      return this.http.post(`${this.apiUrl}/logs/`, logEntry).pipe(
        catchError(error => {
          console.error('Failed to send log to server', error);
          return of(null);
        })
      );
    } catch (error) {
      console.error('Critical logging error', error);
      return of(null);
    }
  }

  // Browser Context Gathering Methods
  private getBrowserName(): string {
    const agent = window.navigator.userAgent.toLowerCase();
    switch (true) {
      case agent.indexOf('edge') > -1: return 'Microsoft Edge';
      case agent.indexOf('opr') > -1: return 'Opera';
      case agent.indexOf('chrome') > -1: return 'Google Chrome';
      case agent.indexOf('trident') > -1: return 'Microsoft Internet Explorer';
      case agent.indexOf('firefox') > -1: return 'Mozilla Firefox';
      case agent.indexOf('safari') > -1: return 'Apple Safari';
      default: return 'Unknown';
    }
  }

  private getOperatingSystem(): string {
    const agent = window.navigator.userAgent.toLowerCase();
    switch (true) {
      case agent.indexOf('win') > -1: return 'Windows';
      case agent.indexOf('mac') > -1: return 'MacOS';
      case agent.indexOf('linux') > -1: return 'Linux';
      case agent.indexOf('android') > -1: return 'Android';
      case agent.indexOf('iphone') > -1: return 'iOS';
      default: return 'Unknown';
    }
  }
}
