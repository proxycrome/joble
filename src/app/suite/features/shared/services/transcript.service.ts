import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environments';
import {
  AIMeetingNoteResponse,
  MeetingNoteDownloadResponse,
} from '../models/transcript';

@Injectable({
  providedIn: 'root',
})
export class TranscriptService {
  private API_BASE_URL = environment.TRANSCRIPT_BASE_URL;

  constructor(private http: HttpClient) {}

  fetchMeetingNotes(
    meetingId: string,
    page = 1
  ): Observable<AIMeetingNoteResponse> {
    return this.http.get<AIMeetingNoteResponse>(
      `${this.API_BASE_URL}/stored-meeting-notes/${meetingId}`,
      { params: { page } }
    );
  }

  fetchMeetingActionItems(rtcID: string, page = 1) {
    return this.http.get(`${this.API_BASE_URL}/stored-action-items/${rtcID}`, {
      params: { page },
    });
  }

  downloadMeetingNote(
    meetingId: string,
    noteId: string
  ): Observable<Blob | MeetingNoteDownloadResponse> {
    return this.http.post(
      `${this.API_BASE_URL}/download-specific-meeting-note`,
      {},
      {
        responseType: 'blob',
        params: { meeting_id: meetingId, note_id: noteId },
      }
    );
  }
}
