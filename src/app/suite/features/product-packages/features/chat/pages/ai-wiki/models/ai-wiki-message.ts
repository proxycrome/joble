export interface AIWikiMessage {
  sender: { name: string; id: string };
  access: string[];
  createdAt: string;
  readStatus: number;
  documents?: AIWikiDocument[];
  text?: string;
}

export interface AIWikiDocument {
  size: number;
  filename: string;
  type: string;
  uploadType: string;
}

export enum AIWikiUploadType {
  Attachment = 'Attachment',
  TrainingMaterial = 'Training Material',
}
