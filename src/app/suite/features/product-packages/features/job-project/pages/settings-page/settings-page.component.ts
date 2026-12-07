import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environments';
import { Action, Store } from '@ngrx/store';
import { selectCurrentUser, selectCurrentUserCompany, selectCurrentUserPackages, selectCurrentUserType } from '@store/auth.store/auth.selectors';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store/user.actions' 
import { Actions, ofType } from '@ngrx/effects';
import { Subject, takeUntil } from 'rxjs';
import { SprintTag } from 'src/app/suite/features/shared/models/project/tag.model';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { UserProfile } from 'src/app/suite/features/shared/models/user/profile.model';
import { Update } from '@ngrx/entity';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { getDateFormat } from 'src/app/suite/features/shared/directives/date-format';

@Component({
  selector: 'app-settings-page',
  templateUrl: './settings-page.component.html',
  styleUrls: ['./settings-page.component.scss']
})
export class SettingsPageComponent implements OnInit, OnDestroy {
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imgBaseUrl = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  maxDate = new Date()
  userImageFile: File | null = null;
  profilePictureUrl: string = '';
  userImageBase64String: any = '';

  companyLogoBase64String: any = '';

  isRequired = Validators.required;
  isEmail = Validators.required;

  countryShortCode = '';

  fullName = '';
  companyName = '';
  companyEmail = '';
  contactNumber = '';
  bio = '';
  address = '';
  zipCode = '';
  country = '';
  countryCode = '';
  timeZone = '';
  gender = 'Female';
  dateOfBirth = new Date();
  profession = '';

  currentUser: any = {};
  userPackages: string[] = [];
  userType = '';
  userId = ''
  userCompany: CompanyModel | any = new CompanyModel;
  profile: any;

  currentMenu: string = 'User Profile'

  constructor(
    private location: Location, 
    private toastr: ToastrService, 
    private actions$: Actions,
    private auth$: AuthService,
    private store$: Store,) {
      // this.fetchInitData()
  }

  ngOnInit() {
    
  }

  fetchInitData() {
    this.store$.select(selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(comp => {
      this.userCompany = comp;
      this.userId = this.userCompany?.user?.Id

      if (this.userId)
        this.store$.dispatch(UserActions.getUserProfile({ userId: this.userId}))
    });
    
    this.store$.select(selectCurrentUserPackages)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(pkg => this.userPackages = (pkg || []));

    this.store$.select(selectCurrentUserType)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(userType => this.userType = (userType || ''));

    this.actions$.pipe(ofType(UserActions.getUserProfileSuccess))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((result: any) => {
      if (result) {
        this.profile = result;

        this.fullName = this.profile.FirstName +' '+ this.profile.LastName;
        this.companyName = '';
        this.dateOfBirth = new Date(this.profile.DOB);
        this.gender = this.profile.Gender
        this.companyEmail = this.profile.Email;
        this.contactNumber = this.profile.PhoneNumber;
        this.bio = this.profile.Bio;
        this.address = this.profile.Address;
        this.zipCode = this.profile.ZipCode;
        this.country = this.profile.Country;
        this.countryCode = this.profile.CountryCode;
        this.timeZone = this.profile.TimeZone;
        this.profilePictureUrl = 'data:image/png;base64,' + this.profile.ProfilePictureUrl

      }
    })


  }

  onSubmit() {
     console.log(this.country, this.contactNumber, this.userImageFile);

    let userData: UserProfile | any = {
      'UserId': this.userId || '',
      'FullName': this.fullName || '',
      'PhoneNumber': this.contactNumber || '',
      'Address': this.address || '',
      'ZipCode': this.zipCode || '',
      'CountryCode': this.countryCode || '',
      'Country': this.country || '',
      'TimeZone': this.timeZone || '',
      'State': "",
      'Bio': this.bio || '',
      'Gender': this.gender == 'Unspecified' ? '' : (this.gender || ''),
      'DateOfBirth': new Date(this.dateOfBirth + 'Z').toISOString() || new Date().toISOString(),
      'Profession': this.profession || '',
      
      // 'ProfilePicture': this.userImageFile,
      // 'ProfilePicture': `${this.userImageBase64String}` || '',
      // 'Email': this.companyEmail,
      // 'InternalOrExternal': "Internal",
      // 'CompanyLogo': this.companyLogoBase64String,
      // SubDomain: this.userCompany?.tenant?.Subdomain,
    }

    

    const formData: any = new FormData();
    Object.keys(userData).forEach((k: string) => {
      formData.append(`${k}`, `${userData[k]}`);
    });

    if (this.userImageFile) formData.append('ProfilePicture', this.userImageFile);

    this.store$.dispatch(UserActions.updateUserProfile({ userData: formData, userType: this.userType }));

    this.actions$.pipe(ofType(UserActions.updateUserProfileSuccess))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((res: any) => {
      console.log(res, 'response');
      
      this.store$.dispatch(UserActions.getUserProfile({ userId: this.userId}))
      this.toastr.info('Profile Updated successfully', 'Success!')
    });
    
    this.actions$.pipe(ofType(UserActions.updateUserProfileFailure))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(({err}) => this.toastr.error(err.error.ResponseMessage, 'Failed!'));
  }

  goBack() {
    this.location.back();
  }

  isotp = true; 
  // SearchCountryField = SearchCountryField;
  // CountryISO = CountryISO;
  // preferredCountries: CountryISO[] = [
  //   CountryISO.Netherlands,
  //   CountryISO.UnitedStates,
  //   CountryISO.Nigeria,
  // ];

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  

}
