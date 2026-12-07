// NGRX
import { createAction, props } from '@ngrx/store';
import { Update, EntityMap, EntityMapOne, Predicate } from '@ngrx/entity';
// Model
import { createTenantModel, createUnemployedModel, SigninModel, UnemployedSigninModel, UnemployedUserModel, UserModel } from 'src/app/suite/features/shared/models/user/user.model';


export const loginUser = createAction('[Auth/API] Login User', props<{ credentials: SigninModel }>());

export const unemployedLoginUser = createAction('[Auth/API] Unemployed Login User', props<{ credentials: UnemployedSigninModel }>());

export const loginSuccess = createAction('[Auth/API] Login Successful', props<{ user: UserModel}>());

export const updateLogin = createAction('[Auth/API] Update Login Data', props<{ update: Update<UserModel>}>());

export const refreshToken = createAction('[Auth/API] Refresh Token Successful', props<{ token: any}>());

export const refreshTokenSuccess = createAction('[Auth/API] Refresh Token Successful', props<{ toke: any}>());

export const unemployedLoginSuccess = createAction('[Auth/API] Unemployed Login Successful', props<{ user: UnemployedUserModel}>());

export const loginFailed = createAction('[Auth/API] Login Failed', props<{ err: any }>());

export const unemployedLoginFailed = createAction('[Auth/API] Unemployed Login Failed', props<{ err: any }>());

export const logoutUser = createAction('[Auth/API] Logout User');

export const logoutToken = createAction('[Auth/API] Logout Token', props<{url: string}>());

export const logoutSuccess = createAction('[Auth/API] Logout Success');

export const logoutFailure = createAction('[Auth/API] Logout Failure', props<{ err: any }>());

export const unemployedLogoutUser = createAction('[Auth/API] Unemployed Logout User');

export const initializeTenantReg = createAction('[Auth/API] Init Tenant Registration', props<{ adminEmail: string }>());

export const initializeUnemployedReg = createAction('[Auth/API] Init Unemployed Registration', props<{ email: string }>());

export const initTenantRegSuccess = createAction('[Auth/API] Init Tenant Registration Successful', props<{ res: any, adminEmail: string }>());

export const initUnemployedRegSuccess = createAction('[Auth/API] Init Unemployed Registration Successful', props<{ res: any, email: string }>());

export const initTenantRegFailure = createAction('[Auth/API] Init Tenant Registration Failed', props<{ err: any }>());

export const initUnemployedRegFailure = createAction('[Auth/API] Init Unemployed Registration Failed', props<{ err: any }>());

export const verifyTenantOTP = createAction('[Auth/API] Verify Tenant OTP', props<{ otp: string,  adminEmail: string }>());

export const verifyUnemployedOTP = createAction('[Auth/API] Verify Unemployed OTP', props<{ otp: string,  adminEmail: string }>());

export const verifyTenantOTPSuccess = createAction('[Auth/API] Tenant OTP Successful', props<{ res: any }>());

export const verifyUnemployedOTPSuccess = createAction('[Auth/API] Unemployed OTP Successful', props<{ res: any }>());

export const verifyTenantOTPFailed = createAction('[Auth/API] Tenant OTP Failed', props<{ err: any }>());

export const verifyUnemployedOTPFailed = createAction('[Auth/API] Unemployed OTP Failed', props<{ err: any }>());

export const registerTenant = createAction('[Auth/API] Tenant Registration', props<{ tenant: createTenantModel }>());

export const registerUnemployed = createAction('[Auth/API] Unemployed Registration', props<{ unemployed: createUnemployedModel }>());

export const registerTenantSuccess = createAction('[Auth/API] Tenant Registration Successful', props<{ res: any }>());

export const registerUnemployedSuccess = createAction('[Auth/API] Unemployed Registration Successful', props<{ res: any }>());

export const registerTenantFailure = createAction('[Auth/API] Tenant Registration Failed', props<{ err: any }>());

export const registerUnemployedFailure = createAction('[Auth/API] Unemployed Registration Failed', props<{ err: any }>());


export const initForgottenPassword = createAction('[Auth/API] Init Forgotten Password', props<{ email: string }>());

export const initForgottenPasswordSuccess = createAction('[Auth/API] Init Forgotten Password Successful', props<{ res: any }>());

export const initForgottenPasswordFailure = createAction('[Auth/API] Init Forgotten Password Failed', props<{ err: any }>());

export const verifyForgottenPasswordOTP = createAction('[Auth/API] Verify Forgotten Password OTP', props<{ otp: string,  adminEmail: string }>());

export const verifyForgottenPasswordOTPSuccess = createAction('[Auth/API] Forgotten Password OTP Successful', props<{ res: any }>());

export const verifyForgottenPasswordOTPFailure = createAction('[Auth/API] Forgotten Password OTP Failed', props<{ err: any }>());

export const resetForgottenPassword = createAction('[Auth/API] Reset Forgotten Password', props<{ password: string,  adminEmail: string }>());

export const resetForgottenPasswordSuccess = createAction('[Auth/API] Reset Forgotten Password Successful', props<{ res: any }>());

export const resetForgottenPasswordFailure = createAction('[Auth/API] Reset Forgotten Password Failed', props<{ err: any }>());

// export const resetAuthState = createAction('[Auth/API] Reset Auth State');

// export const resetUnemployedAuthState = createAction('[Auth/API] Reset Unemployed Auth State');


