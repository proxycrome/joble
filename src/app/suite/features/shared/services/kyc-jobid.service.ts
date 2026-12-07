import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { Observable } from 'rxjs';
import { kycIds, newCategory, newDataClass, setupEmployee, updateDataClass, kycTag, KycExpiring, kycVerf, kycWork, uploadEmployee, highTrust, otherTrust, inviteGuarantor, companyDetailsInfo, addressInformation, dynamicField } from '../models/project/kyc-jobid.model';
import { selectCurrentUserCompany } from '@store/auth.store';
import { Store } from '@ngrx/store';

@Injectable({
  providedIn: 'root'
})
export class KycJobidService {

  API_BASE_URL = 'api';
  company: string = '';

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService, private store: Store) {
    this.API_BASE_URL = this.$base.getURL();
    this.store.select(selectCurrentUserCompany).subscribe((el: any) => this.company = el.tenant?.CompanyName)
  }

  //DATA CLASS ENDPOINTS
  getAllDataClass(): Observable<any>{
    return this.http.get(this.API_BASE_URL + `/DataClass/GetAllDataClassWithCategories`)
  }

  getAllCategories(): Observable<any>{
    return this.http.get(this.API_BASE_URL + `/DataClass/GetAllCategories`)
  }

  addNewCategory(payload: newCategory): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/DataClass/AddNewCategory`, payload)
  }

  addNewDataClass(payload: newDataClass): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/DataClass/AddNewDataClasses`, payload)
  }

  updateDataClassbyId(payload: updateDataClass): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/DataClass/UpdateDataClassById`, payload)
  }

  //EMPLOYEE ENDPOINTS
  getEmployeeList(pageNumber: number, pageSize: number): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/KYC/DisplayEmployeeKyc?companyName=${this.company}&pageNumber=${pageNumber}&pageSize=${pageSize}`)
  }

  setEmployeeForInvite(payload: setupEmployee): Observable<any>{

    return this.http.post(this.API_BASE_URL + `/KYC/SetUpEmployeeForInvite?companyName=${this.company}`, payload)
  }

  uploadEmployeesForInvite(payload: uploadEmployee[]): Observable<any>{
    return this.http.post(this.API_BASE_URL + `/KYC/ImportEmployeeForKyc?companyName=${this.company}`, payload)
  }

  //COMPANY ENDPOINTS

  getCompanyList(pageNumber: number, pageSize: number): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/CompanyKyc/DisplayCompanyKyc?Name=${this.company}&pageNumber=${pageNumber}&pageSize=${pageSize}`)
  }

  setCompanyForInvite(payload: any, comp: string): Observable<any>{
    return this.http.post(this.API_BASE_URL + `/CompanyKyc/SetUpCompanyForInvite?inviteeName=${this.company}`, payload)
  }


  ///EMPLOYEE ACTIONS

  sendEmployeeReminder(kycIds: kycIds): Observable<any>{
    return this.http.post(this.API_BASE_URL + `/KYC/SendEmployeeReminder?companyName=${this.company}`, kycIds)
  }

  changeWorkTerms(kycWork: kycWork): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/ChangeWorkTerms`, kycWork)
  }

  changeExpiringDate(kycExpiring: KycExpiring): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/ChangeExpiringDate`, kycExpiring)
  }

  changeTag(kycTag: kycTag): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/ChangeTag`, kycTag)
  }

  changeVerificationLevel(kycVerf: kycVerf): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/ChangeVerification`, kycVerf)
  }

  deleteEmployee(kycIds: kycIds): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/DeleteEmployeeKyc`, kycIds)
  }

  searchByKeyword(keyword: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/KYC/searchByKeyword?keyword=${keyword}`)
  }

  searchByKeywordPage(keyword: string, page: number, pageSize: number): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/KYC/DisplaySearchedEmployeeKyc?companyName=${this.company}&keyword=${keyword}&page=${page}&pageSize=${pageSize}`)
  }

  searchByTag(tag: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/KYC/searchByTags?tag=${tag}`)
  }

  searchByTagPage(page: number, pageSize: number, tag: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/KYC/DisplaySearchByTags?companyName=${this.company}&page=${page}&pageSize=${pageSize}&tag=${tag}`)
  }

  getEmployeeById(kycId: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/KYC/GetEmployeeKycById?kycId=${kycId}`)
  }


  //ONBOARDING PROCESSING

  setupHighTrust(payload: highTrust): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/HighTrustProcessing`, payload)
  }

  setupOtherTrust(payload: otherTrust): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/HighTrustProcessing`, payload)
  }

  setupAndInviteGuarantors(kycid: string, payload: inviteGuarantor[]): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/KYC/SetupAndInviteGuarantors?kycId=${kycid}`, payload)
  }

  checkKycStatus(userid: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/KYC/KycStatus?userId=${userid}`)
  }

  // Companys KYC
  createCompanyBasicInfo(companyKycId:string, payload: companyDetailsInfo): Observable<any> {
    return this.http.post<any>(this.API_BASE_URL + `/CompanyKyc/BasisInformationProcessing?companyKycId=${companyKycId}`, payload)
  }

  createCompanyAddressInfo(companyKycId:string, payload: addressInformation): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/CompanyKyc/AddressInformationProcessing?companyKycId=${companyKycId}`, payload) 
  }

  addCompanySignatory(companyKycId:string, payload: any): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/CompanyKyc/AddCompanySignatory?companyKycId=${companyKycId}`, payload)
  }

  addCompanyUbo(companyKycId:string, payload: any): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/CompanyKyc/AddCompanyUBO?companyKycId=${companyKycId}`, payload)
  }

  uploadKycDocuments(companyKycId:string, payload: any): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/CompanyKyc/UploadCompanyKycDocuments?companyKycId=${companyKycId}`, payload)
  }

  getAddedBasicInfo(companyKycId: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/companykyc/displaycompanybasicinformation?companyKycId=${companyKycId}`)
  }

  getCompanyAddressInfo(companyKycId: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/companykyc/displaycompanyaddresses?companyKycId=${companyKycId}`)
  }

  getAddedSignatories(companyKycId: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/companykyc/showsignatories?companyKycId=${companyKycId}`)
  }

  getAddedUbo(companyKycId: string): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/companykyc/showubo?companyKycId=${companyKycId}`)
  }

  // getAllAddedSignatories(companyKycId: string): Observable<any>{
  //   return this.http.get<any>(this.API_BASE_URL + `/CompanyKyc/ShowCompanySignatory?companyKycId=${companyKycId}`)
  // }

  editCompanySignatory(signatoryEmail: string, payload: any): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/companykyc/editcompanysignatory?signatoryEmail=${signatoryEmail}`, payload)
  }

  getCompanyKycId(userId: string, payload:any): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/CompanyKyc/ProcessCompanyKyc?userId=${userId}`, payload) 
  }

  // SETTINGS ENDPOINTS
  addEmployeeKycDynamicField(payload: dynamicField): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/Settings/AddEmployeeKycDynamicField`, payload)
  }

  getPredefinedCategories(): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/Settings/GetPredefinedCategories`)
  }

  getOtherCategories(): Observable<any>{
    return this.http.get<any>(this.API_BASE_URL + `/Settings/GetOtherCategories`)
  }

  deleteDataClassCategory(categoryId: string, dataclassId: string): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/Settings/DeleteDataClassCategory?dataclassId=${dataclassId}&categoryId=${categoryId}`, '')
  }

  deleteOtherCategory(categoryId: string): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/Settings/DeleteOtherCategory?categoryId=${categoryId}`, '')
  }

  deleteDataClass(payload: string[]): Observable<any>{
    return this.http.post<any>(this.API_BASE_URL + `/Settings/DeleteDataclass`, payload)
  }
}
