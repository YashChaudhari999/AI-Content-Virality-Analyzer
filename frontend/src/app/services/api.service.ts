import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { timeout, retry, catchError } from 'rxjs/operators';
import { AnalysisResult } from '../models/analysis.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:5000';

  /** Request timeout in milliseconds (65s — slightly above backend's 60s AI timeout) */
  private readonly REQUEST_TIMEOUT = 65000;

  /** Max retry attempts for transient failures */
  private readonly MAX_RETRIES = 1;

  constructor(private http: HttpClient) {}

  /**
   * Sends content to the backend for virality analysis.
   *
   * @param caption - Optional caption text
   * @param image   - Optional image File
   * @param video   - Optional video File
   * @returns Observable of the structured analysis result
   */
  analyzeContent(
    caption: string | null,
    image: File | null,
    video: File | null
  ): Observable<AnalysisResult> {
    const formData = new FormData();

    if (caption) {
      formData.append('caption', caption);
    }
    if (image) {
      formData.append('image', image, image.name);
    }
    if (video) {
      formData.append('video', video, video.name);
    }

    return this.http
      .post<AnalysisResult>(`${this.baseUrl}/analyze`, formData)
      .pipe(
        timeout(this.REQUEST_TIMEOUT),
        retry({
          count: this.MAX_RETRIES,
          delay: (error, retryCount) => {
            // Only retry on network errors or 5xx, not on 4xx client errors
            if (error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500) {
              return throwError(() => error);
            }
            return timer(1000 * retryCount);
          },
        }),
        catchError((error) => {
          return throwError(() => this.normalizeError(error));
        })
      );
  }

  /**
   * Normalizes different error types into a consistent shape
   * that the component can easily display.
   */
  private normalizeError(error: any): any {
    // Timeout error
    if (error?.name === 'TimeoutError') {
      return {
        error: {
          error: 'Request timed out',
          message: 'The analysis is taking too long. Please try again with simpler content.',
        },
      };
    }

    // Network error (no internet, CORS, server down)
    if (error instanceof HttpErrorResponse && error.status === 0) {
      return {
        error: {
          error: 'Connection failed',
          message: 'Cannot reach the server. Please check that the backend is running on port 5000.',
        },
      };
    }

    // Server error with body
    if (error instanceof HttpErrorResponse && error.error) {
      return error;
    }

    // Fallback
    return {
      error: {
        error: 'Unknown error',
        message: 'Something unexpected happened. Please try again.',
      },
    };
  }
}
