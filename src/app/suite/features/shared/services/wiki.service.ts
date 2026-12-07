import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseUrlService } from './base-url.service';
import {
  UpdateWikiBatchFileAccessRequest,
  UpdateTeamMembersAccessRequest,
  UpdateWikiFileRequest,
  WikiAccessFilter,
  WikiAllAccessFilter,
  WikiFile,
  WikiFileContainerResponse,
  WikiFilesRequest,
  WikiFileUploadRequest,
  WikiTeamMember,
  WikiBatchFile,
  AddWikiTextContentRequest,
} from '../models/wiki';
import {
  QueryPaginatedResponse,
  QueryResponse,
} from '../models/base/query-results.modet';
import { deleteWikiFile } from '@store/wiki-file';

@Injectable({
  providedIn: 'root',
})
export class WikiService {
  private API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  fetchTeamMembersWithAccess(
    page = 1,
    pageSize = 10,
    filter: WikiAccessFilter = WikiAllAccessFilter.All
  ) {
    return this.http.get<QueryPaginatedResponse<WikiTeamMember>>(
      `${this.API_BASE_URL}/wikiaccess/getteammemberswithwikiaccess`,
      {
        params: { pageNumber: page, pageSize, filter },
      }
    );
  }

  updateTeamMembersAccess(request: UpdateTeamMembersAccessRequest) {
    return this.http.post<QueryResponse<WikiTeamMember>>(
      `${this.API_BASE_URL}/wikiaccess/updatewikiaccess`,
      request
    );
  }

  uploadFile(request: WikiFileUploadRequest) {
    const formData = new FormData();
    formData.append(`File`, request.file);
    formData.append(`Description`, request.description);
    formData.append(`BatchId`, request.batchId);
    formData.append(`WikiFileType`, request.fileType);

    for (const id of request.departmentIds) {
      formData.append(`DepartmentIds`, id);
    }

    if (request.text) {
      formData.append('TextContent', request.text);
    }
    return this.http.post<QueryResponse<WikiBatchFile>>(
      `${this.API_BASE_URL}/wikifile/uploadfile`,
      formData,
      {
        reportProgress: true,
        observe: 'events',
      }
    );
  }

  fetchFiles(request: WikiFilesRequest) {
    return this.http.post<QueryResponse<WikiFileContainerResponse>>(
      `${this.API_BASE_URL}/wikifile/getfiles`,
      request
    );
  }

  updateFile(request: UpdateWikiFileRequest) {
    return this.http.put<QueryResponse<WikiFile>>(
      `${this.API_BASE_URL}/wikifile/updatedetails`,
      request
    );
  }

  updateBatchFileAccess(request: UpdateWikiBatchFileAccessRequest) {
    return this.http.put<QueryResponse<WikiBatchFile>>(
      `${this.API_BASE_URL}/wikifile/updatedepartmentaccess`,
      request
    );
  }

  deleteWikiFile(fileId: string) {
    return this.http.delete<QueryResponse<boolean>>(
      `${this.API_BASE_URL}/wikifile/delete/${fileId}`
    );
  }

  addTextContent(request: AddWikiTextContentRequest) {
    return this.http.post<QueryResponse<WikiBatchFile>>(
      `${this.API_BASE_URL}/wikifile/addtextcontent`,
      request
    );
  }
}
