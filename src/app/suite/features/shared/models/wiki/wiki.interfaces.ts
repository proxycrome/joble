import {
  QueryPaginatedResponse,
  QueryPaginationResponse,
} from '../base/query-results.modet';
import {
  WikiAccessFilter,
  WikiFileStatus,
  WikiFileType,
  WikiMemberAccessStatus,
} from './wiki.enums';

export interface UpdateTeamMemberAccessRequest {
  UserId: string;
  AccessStatus: WikiMemberAccessStatus;
}

export interface UpdateTeamMembersAccessRequest {
  AccessUpdates: UpdateTeamMemberAccessRequest[];
}

export interface WikiTeamMember {
  Id: string;
  UserId: string;
  FirstName: string;
  LastName: string;
  Email: string;
  AccessStatus: WikiMemberAccessStatus;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface WikiFileUploadRequest {
  file: File;
  description: string;
  departmentIds: string[];
  fileType: WikiFileType;
  text?: string;
  batchId: string;
}

interface WikiFilesQuery {
  SearchTerm?: string;
  DepartmentIds?: string[];
  UploadStatuses?: WikiFileStatus;
  UploadedFrom?: string;
  UploadedTo?: string;
  IncludeDeleted?: boolean;
  PageNumber: number;
  PageSize: number;
  FileTypes?: WikiFileType[];
}

export interface WikiFilesRequest extends WikiFilesQuery {
  GroupByBatch: boolean;
}

export interface WikiBatchFilesRequest extends WikiFilesQuery {
  GroupByBatch?: boolean;
}

export interface WikiFileDepartmentAccess {
  DepartmentId: string;
  DepartmentName: string;
  IsActive: boolean;
}

export interface WikiFile {
  Id: string;
  FileName: string;
  FileType: string;
  FileSize: number;
  FileSizeFormatted: string;
  UploadStatus: WikiFileStatus;
  UploadedDate: string;
  UploadedBy: string;
  UploadedById: string;
  Description: string | null;
  LastAccessedDate: string | null;
  PresignedUrl: string;
  BatchId: string;
  WikiFileType: WikiFileType;
  TextContent: string | null;
  DepartmentAccess: WikiFileDepartmentAccess[];
}

export interface WikiBatchFile {
  BatchId: string;
  WikiFileType: WikiFileType;
  Files: WikiFile[];
  TextContent: string | null;
  TextContentFileId: string | null;
  CreatedAt: string;
  UploadedBy: string;
  UploadedById: string;
  DepartmentAccess: WikiFileDepartmentAccess[];
}

export interface WikiFileContainerResponse {
  BatchGroups: WikiBatchFile[];
  IndividualFiles: WikiFile[];
  Pagination: QueryPaginationResponse;
}

export interface UpdateWikiFileRequest {
  FileId: string;
  WikiFileType?: WikiFileType;
  Description?: string;
}

export interface WikiBatchFileAccessUpdate {
  DepartmentId: string;
  IsActive: boolean;
}

export interface UpdateWikiBatchFileAccessRequest {
  BatchId: string;
  WikiDepartmentAccess: WikiBatchFileAccessUpdate[];
}

export interface AddWikiTextContentRequest {
  TextContent: string;
  Description: string;
  DepartmentIds: string[];
  BatchId: string;
  WikiFileType: WikiFileType;
}
