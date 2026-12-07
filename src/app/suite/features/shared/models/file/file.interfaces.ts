export interface FileDTO {
  id: string;
  size: number;
  url: string;
  filename: string;
  text?: string;
  uploadedBy?: string;
  uploadedById?: string;
}

export interface FileViewerDialogData {
  files: FileDTO[];
  selectedIndex: number;
}
