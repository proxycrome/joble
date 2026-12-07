export interface newCategory{
    Name: string
}

export interface newDataClass{
    Name: string
    CategoryIds: string[]
}

export interface updateDataClass{
    DataClassId: string
    NewDataClassName: string
    NewCategoryIds: string[]
}


//////////////////

export interface setupEmployee {
    FirstName: string
    EmployeeEmail: string
    Tag: string
    JobRole: string
    DataClassDto: dataClass
    TrustLevel: string
    Contract: string
}

export interface uploadEmployee {
    FirstName: string
    EmployeeEmail: string
    JobRole: string
    TrustLevel: string
    ContractType: string
    Location: string
    Date: Date
    DataclassIds: string[]
}

export interface dataClass{
    DataclassIds: string[]
    CategoryIds: string[]
}

export interface kycIds{
    KycIds: string[]
}

export interface kycTag{
    KycIds: string[]
    Tag: string
}

export interface KycExpiring{
    KycIds: string[]
    ExpiringDate: string
}

export interface kycVerf{
    KycIds: string[]
    TrustLevel: string
}

export interface kycWork{
    KycIds: string[]
    ContractType: string
}

///////COMPANY
export interface setupCompany{
    BusinessName: string
    BusinessEmail: string
    VerificationLevel: string
    Location: string
    Tag: string
    DataClassDto: dataClass
    Industry: string
}


//ONBOARDING PROCESSING

export interface highTrust{
    KycId: string
    FirstName: string
    LastName: string
    OtherName: string
    EmployeeEmail: string
    DateOfBirth: string
    Gender: string
    PhoneNo: string
    Nationality: string
}

export interface otherTrust{
    KycId: string
    Address: string
    Country: string
    PostalCode: string
    State: string
    City: string
    AddressFile: string
    Passport: string | null
    DriverLicense: string | null
    NIN: string | null
    FaceRecognition: string
}

export interface inviteGuarantor  {
    FirstName: string
    LastName: string
    Email: string
    Relationship: string
    PhoneNo: string
    Nationality: string
}

// Onboarding companys
export interface processCompanyKyc{
    CompanyEmail?: string;
    RegisteredName?: string;
    TradeName?: string;
    VATNumber?: string;
    RegistrationNumber?: string;
    PhoneNumber?: string;
    LegalFormEntity?: string;
    CompanyLogo?: string;
}

export interface companyDetailsInfo {
    CompanyKycId?: string
    CompanyEmail?: string
    RegisteredName?: string
    TradeName?: string
    VATNumber?: string
    RegistrationNumber?: string
    PhoneNumber?: string
    LegalFormEntity?: string
    CompanyLogo?: string
}

export interface addressInformation {
    IsCompanyTheHeadQuarter?: boolean
    HeadQuarterAddress?: string
    HeadQuarterCountry?: string
    HeadQuarterState?: string
    HeadQuarterCity?: string
    HeadQuarterPostalCode?: string
    CompanyAddress?: string
    CompanyCountry?: string
    CompanyState?: string
    CompanyCity?: string
    CompanyPostalCode?: string
}

export interface Signatory {
        FirstName?: string,
        Email?: string,
        SignatoryPower?: string,
        SignatoryLevel?: string
}

//SETTINGS MODELS

export interface dynamicField{
    FieldName: string
    FieldType: string
    TrustLevel: string
}