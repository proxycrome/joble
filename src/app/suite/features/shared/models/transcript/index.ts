export interface AIMeetingNoteResponse {
  items: AIMeetingNote[];
  count: 0;
}

export interface AIMeetingNote {
  id: number;
  note_id: string;
  meeting_notes: {
    note_id: string;
    cached_at: string;
    meeting_notes: string;
    found_meeting_notes: string;
  };
  message: string;
  cached_at: string;
  created_at: string;
}

export interface MeetingNoteDownloadResponse {
  success: boolean;
  message: string;
  error: string;
}
