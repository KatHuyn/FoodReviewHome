import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UploadResponse {
  success: boolean;
  url: string;
  fileName: string;
}

export interface MultiUploadResponse {
  success: boolean;
  files: { url: string; fileName: string }[];
}

export interface VideoUploadResponse {
  success: boolean;
  url: string;
  fileName: string;
}

@Injectable({
  providedIn: 'root',
})
export class UploadService {
  private apiUrl = `${environment.apiUrl}/upload`;

  constructor(private http: HttpClient) { }

  uploadImage(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UploadResponse>(`${this.apiUrl}/image`, formData);
  }

  uploadImages(files: File[]): Observable<MultiUploadResponse> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return this.http.post<MultiUploadResponse>(`${this.apiUrl}/images`, formData);
  }

  uploadVideo(file: File): Observable<VideoUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<VideoUploadResponse>(`${this.apiUrl}/video`, formData);
  }
}

