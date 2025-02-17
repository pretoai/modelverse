import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, from, of } from 'rxjs';
import { catchError, mergeMap, tap } from 'rxjs/operators';
import { environment } from '@environments/environment';

export interface ChunkMetadata {
  chunkIndex: number;
  totalChunks: number;
  fileSize: number;
  originalName: string;
  contentType: string;
  uploadId: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChunkedUploadService {
  private readonly CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  uploadFile(file: File, modelId: string): Observable<any> {
    const chunks = this.splitFileIntoChunks(file);
    const uploadId = this.generateUploadId();
    const uploadProgress = new Subject<number>();

    const uploadChunks$ = from(chunks).pipe(
      mergeMap((chunk, index) => {
        const metadata: ChunkMetadata = {
          chunkIndex: index,
          totalChunks: chunks.length,
          fileSize: file.size,
          originalName: file.name,
          contentType: file.type,
          uploadId
        };

        return this.uploadChunk(chunk, metadata, modelId).pipe(
          tap(() => {
            const progress = ((index + 1) / chunks.length) * 100;
            uploadProgress.next(progress);
          })
        );
      }, 3) // Concurrent uploads
    );

    return new Observable(observer => {
      uploadChunks$.subscribe({
        next: (response) => {
          if (response.completed) {
            observer.next(response);
            observer.complete();
          }
        },
        error: (error) => observer.error(error),
        complete: () => {
          this.completeUpload(uploadId, modelId).subscribe(
            response => {
              observer.next(response);
              observer.complete();
            },
            error => observer.error(error)
          );
        }
      });

      return {
        unsubscribe() {
          this.cancelUpload(uploadId, modelId).subscribe();
        }
      };
    });
  }

  private splitFileIntoChunks(file: File): Blob[] {
    const chunks: Blob[] = [];
    let start = 0;

    while (start < file.size) {
      const chunk = file.slice(start, start + this.CHUNK_SIZE);
      chunks.push(chunk);
      start += this.CHUNK_SIZE;
    }

    return chunks;
  }

  private uploadChunk(
    chunk: Blob,
    metadata: ChunkMetadata,
    modelId: string
  ): Observable<any> {
    const formData = new FormData();
    formData.append('chunk', chunk);
    formData.append('metadata', JSON.stringify(metadata));

    return this.http.post(
      `${this.apiUrl}/${modelId}/versions/chunk/`,
      formData
    ).pipe(
      catchError(error => {
        console.error('Chunk upload failed:', error);
        return of(error);
      })
    );
  }

  private completeUpload(uploadId: string, modelId: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/${modelId}/versions/complete/`,
      { uploadId }
    );
  }

  private cancelUpload(uploadId: string, modelId: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${modelId}/versions/cancel/${uploadId}/`
    );
  }

  private generateUploadId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
