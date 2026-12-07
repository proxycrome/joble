import { Platform } from '../telephony/call.enums';

export interface CreateServerTokenRequest {
  Application: 'Joble';
  Token: string;
  userId: string;
  Subdomain: string;
  Platform: Platform;
}
