import { environment } from 'src/environments/environments';
import { ISocialMediaList } from '../models/others/social-media.model';

const iconBaseURL = `${environment.assetsIconsBaseUrl}social-media/`;
export const SHARE_ON_SOCIAL_MEDIA_LIST: ISocialMediaList[] = [
  {
    type: 'whatsapp',
    iconURL: `${iconBaseURL}whatsapp.png`,
    color: '#60D66A',
  },
  {
    type: 'twitter',
    iconURL: `${iconBaseURL}twitter.png`,
    color: '#03A9F4',
  },
  {
    type: 'telegram',
    iconURL: `${iconBaseURL}telegram.png`,
    color: '#039BE5',
  },
  {
    type: 'linkedin',
    iconURL: `${iconBaseURL}linkedin.png`,
    color: '#0077B5',
  },
  {
    type: 'email',
    iconURL: `${iconBaseURL}email.png`,
    color: '#C33535',
  },
  {
    type: 'facebook',
    iconURL: `${iconBaseURL}facebook.png`,
    color: '#475993',
  },
];
