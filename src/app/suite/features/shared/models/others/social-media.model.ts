export type SocialMediaPlatform =
  | 'facebook'
  | 'twitter'
  | 'whatsapp'
  | 'messenger'
  | 'telegram'
  | 'linkedin'
  | 'email'
  | 'instagram'
  | 'youtube';

export interface ISocialMediaList {
  type: SocialMediaPlatform;
  iconURL: string;
  shareText?: string;
  disabled?: boolean;
  url?: string;
  color?: string;
}

export interface IShareDialogData {
  url: string;
  text: string;
  title: string;
}
