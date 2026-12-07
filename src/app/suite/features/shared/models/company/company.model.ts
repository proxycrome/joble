import { BaseModel } from "../base/base.model";

export class CompanyModel extends BaseModel{
    Active: boolean = false; 
    Email: string = '';
    TenantId: string = '';
    UserId: string = '';
    tenant: any = {};
    user: any = {}
    IsTwoFactorEnabled: boolean = false;
}