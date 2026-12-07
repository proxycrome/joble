import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environments';
import {
  QueryPaginatedResponse,
  QueryResponse,
} from '../models/base/query-results.modet';
import {
  AddContactsToCampaignRequest,
  ContactsGroupActionRequest,
  Campaign,
  Contact,
  CreateBulkContactRequest,
  CreateCampaignRequest,
  CreateContactGroupRequest,
  CreateContactRequest,
  UpdateCampaignRequest,
  UpdateContactGroupRequest,
  UpdateContactRequest,
  UpdateContactGroupStatusRequest,
  UploadContactGroupFileRequest,
  ContactGroup,
  UpdateCampaignStatusRequest,
} from '../models/contact';

@Injectable({
  providedIn: 'root',
})
export class PhoneBookService {
  public API_BASE_URL = environment.API_BASE_URL;

  constructor(private http: HttpClient) {}

  getContactById(contactId: string) {
    return this.http.get<QueryResponse<Contact>>(
      `${this.API_BASE_URL}/contact/getcontactbyid/${contactId}`
    );
  }

  getUserContacts() {
    return this.http.get<QueryResponse<Contact[]>>(
      `${this.API_BASE_URL}/contact/getusercontacts`
    );
  }

  getAllContacts(PageNumber = 1, PageSize = 30, UserIds: string[] = []) {
    return this.http.post<
      QueryResponse<{
        Contacts: Contact[];
        PageNumber: number;
        PageSize: number;
        TotalCount: number;
        TotalPages: number;
      }>
    >(`${this.API_BASE_URL}/contact/getallcontacts`, {
      PageNumber,
      PageSize,
      UserIds,
    });
  }

  verifyContactsUpload() {
    return this.http.get<QueryResponse<boolean>>(
      `${this.API_BASE_URL}/v1/Contact/has-uploaded-contact`
    );
  }

  createContact(request: CreateContactRequest) {
    return this.http.post<QueryResponse<Contact>>(
      `${this.API_BASE_URL}/contact/createcontact`,
      request
    );
  }

  createContacts(request: CreateBulkContactRequest) {
    return this.http.post<QueryResponse<Contact[]>>(
      `${this.API_BASE_URL}/contact/createcontacts`,
      request
    );
  }

  updateContact(request: UpdateContactRequest) {
    return this.http.put<QueryResponse<Contact>>(
      `${this.API_BASE_URL}/contact/updatecontact`,
      request
    );
  }

  deleteContact(contactId: string) {
    return this.http.delete(
      `${this.API_BASE_URL}/contact/deletecontact/${contactId}`
    );
  }

  uploadContacts(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(
      `${this.API_BASE_URL}/contact/uploadcontacts`,
      formData
    );
  }

  createCampaign(request: CreateCampaignRequest) {
    return this.http.post<QueryResponse<Campaign>>(
      `${this.API_BASE_URL}/campaign/createcampaign`,
      request
    );
  }

  updateCampaign(request: UpdateCampaignRequest) {
    return this.http.put<QueryResponse<any>>(
      `${this.API_BASE_URL}/campaign/updatecampaign`,
      request
    );
  }

  updateCampaignStatus(request: UpdateCampaignStatusRequest) {
    return this.http.patch<QueryResponse<any>>(
      `${this.API_BASE_URL}/campaign/updatecampaignstatus`,
      request
    );
  }

  deleteCampaign(campaignId: string) {
    return this.http.delete<QueryResponse<any>>(
      `${this.API_BASE_URL}/campaign/deletecampaign/${campaignId}`
    );
  }

  getCampaignById(campaignId: string) {
    return this.http.delete<QueryResponse<any>>(
      `${this.API_BASE_URL}/campaign/getcampaignbyid/${campaignId}`
    );
  }

  getCampaignStats() {
    return this.http.delete<QueryResponse<any>>(
      `${this.API_BASE_URL}/campaign/getcampaignstats`
    );
  }

  getUserCampaigns(
    pageNumber: number,
    pageSize: number,
    filter: 'Active' | 'Completed' = 'Active'
  ) {
    return this.http.get<
      QueryResponse<{
        Campaigns: Campaign[];
        PageNumber: number;
        PageSize: number;
        TotalCount: number;
        TotalPages: number;
      }>
    >(`${this.API_BASE_URL}/campaign/getusercampaigns`, {
      params: { pageNumber, pageSize, status: filter },
    });
  }

  getAllCampaigns(pageNumber: number, pageSize: number) {
    return this.http.get<QueryPaginatedResponse<Campaign[]>>(
      `${this.API_BASE_URL}/campaign/getallcampaigns`,
      { params: { pageNumber, pageSize } }
    );
  }

  // addContactsToCampaign(request: AddContactsToCampaignRequest) {
  //   return this.http.post<QueryResponse<any>>(
  //     `${this.API_BASE_URL}/contact/addcontactstocampaign`,
  //     request
  //   );
  // }

  // removeContactsFromCampaign(request: AddContactsToCampaignRequest) {
  //   return this.http.post<QueryResponse<any>>(
  //     `${this.API_BASE_URL}/contact/removecontactsfromcampaign`,
  //     request
  //   );
  // }

  getUserAssignedPhonenumbers(userId: string) {
    return this.http.get<QueryResponse<any>>(
      `${this.API_BASE_URL}/phonenumber/user/phonenumbers`,
      { params: { userId } }
    );
  }

  createContactGroup(request: CreateContactGroupRequest) {
    const formData = new FormData();
    formData.append('Name', request.Name);
    formData.append('SalePitch', request.SalePitch);
    formData.append('UserId', request.UserId);
    formData.append('Language', request.Language);
    formData.append('PreferredVoiceAI', `${request.PreferredVoiceAI}`);

    for (let id of request.ContactIds) {
      formData.append('ContactIds', id);
    }

    if (request.AttachmentFile) {
      formData.append('AttachmentFile', request.AttachmentFile);
    }

    return this.http.post<QueryResponse<ContactGroup>>(
      `${this.API_BASE_URL}/contact/creategroup`,
      formData
    );
  }

  updateContactGroup(request: UpdateContactGroupRequest) {
    return this.http.put<QueryResponse<ContactGroup>>(
      `${this.API_BASE_URL}/contact/updategroup`,
      request
    );
  }

  deleteContactGroup(groupId: string) {
    return this.http.delete<QueryResponse<any>>(
      `${this.API_BASE_URL}/contact/deletegroup/${groupId}`
    );
  }

  getContactGroupById(groupId: string) {
    return this.http.get<QueryResponse<ContactGroup>>(
      `${this.API_BASE_URL}/contact/getgroupbyid/${groupId}`
    );
  }

  getUserContactGroups(pageNumber: number, pageSize: number) {
    return this.http.get<
      QueryResponse<{
        Groups: ContactGroup[];
        PageNumber: 1;
        PageSize: 20;
        TotalCount: 0;
        TotalPages: 0;
      }>
    >(`${this.API_BASE_URL}/contact/getusergroups`, {
      params: { pageNumber, pageSize },
    });
  }

  getAllContactGroups(pageNumber: number, pageSize: number) {
    return this.http.get<QueryPaginatedResponse<any>>(
      `${this.API_BASE_URL}/contact/getallgroups`,
      { params: { pageNumber, pageSize } }
    );
  }

  addContactsToGroup(request: ContactsGroupActionRequest) {
    return this.http.post<QueryPaginatedResponse<any>>(
      `${this.API_BASE_URL}/contact/addcontactstogroup`,
      request
    );
  }

  removeContactsFromGroup(request: ContactsGroupActionRequest) {
    return this.http.post<QueryPaginatedResponse<any>>(
      `${this.API_BASE_URL}/contact/removecontactsfromgroup`,
      request
    );
  }

  updateContactGroupStatus(request: UpdateContactGroupStatusRequest) {
    return this.http.put<QueryPaginatedResponse<any>>(
      `${this.API_BASE_URL}/contact/updategroupstatus`,
      request
    );
  }

  getContactGroupStats(pageNumber: number, pageSize: number) {
    return this.http.get<QueryPaginatedResponse<any>>(
      `${this.API_BASE_URL}/contact/getgroupstats`,
      { params: { pageNumber, pageSize } }
    );
  }

  uploadContactGroupFile(request: UploadContactGroupFileRequest) {
    const formData = new FormData();
    formData.append('GroupId', request.GroupId);
    formData.append('AttachmentFile', request.AttachmentFile);
    formData.append('UserId', request.UserId);

    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/contact/uploadgroupfile`,
      formData
    );
  }

  deleteContactGroupFile(groupId: string) {
    return this.http.delete<QueryResponse<any>>(
      `${this.API_BASE_URL}/contact/deletegroupfile/${groupId}`
    );
  }
}
