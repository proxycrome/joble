import { companyUser } from "../user/user.model"

export class CompanyModel {
        CompanyId : string = '';
        Name : string = '';
        PhoneNumber : string = '';
        Address : string = '';
        Description : string = '';
        Location : string = '';
        Size : string = '';
        Website : string = '';
        VATReistration : string = '';
        EmailAddress : string = '';
        LogoUrl : string = '';
        UpdatedBy : string = '';
        LastUpdate : Date = new Date;
        UserId : string = '';
        User: companyUser = new companyUser;
        ContactId : string = '';
        Status : string = 'Active';
        DateCreated : Date = new Date;
}