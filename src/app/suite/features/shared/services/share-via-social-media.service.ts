import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { from, map, of } from 'rxjs';
import { ShareUrlModalComponent } from '../components/share-url-modal/share-url-modal.component';
import {
  IShareDialogData,
  SocialMediaPlatform,
} from '../models/others/social-media.model';

@Injectable({
  providedIn: 'root',
})
export class ShareViaSocialMediaService {
  constructor(private dialog: MatDialog) {}

  openShareDialog(url: string, text: string, title = 'JobPro') {
    const shareData: IShareDialogData = {
      text,
      url,
      title,
    };
    if (!navigator.canShare) {
      return this.popupShare(shareData);
    } else {
      try {
        return from(navigator.share(shareData)).pipe(map(() => of(null)));
      } catch (error) {
        return this.popupShare(shareData);
      }
    }
  }

  shareCampaign(
    socialMedia: SocialMediaPlatform,
    url: string,
    text: string,
    title: string
  ) {
    let socialMediaURL = '';

    switch (socialMedia) {
      case 'facebook':
        socialMediaURL = `https://facebook.com/sharer.php?u=${url}`;
        break;
      case 'whatsapp':
        socialMediaURL = `https://api.whatsapp.com/send?text=${text}%0D%0A${url}`;
        break;
      case 'linkedin':
        socialMediaURL = `https://www.linkedin.com/shareArticle?url=${url}&summary=${text}&title=${title}&source=JobPro`;
        break;
      case 'telegram':
        socialMediaURL = `https://telegram.me/share/url?url=${url}&text=${text}`;
        break;
      case 'twitter':
        socialMediaURL = `https://twitter.com/intent/tweet?url=${url}&text=${text}&hashtags=JobPro`;
        break;
      case 'email':
        socialMediaURL = `mailto:?subject=${title}&body=${text}%0D%0A${url}`;
        break;
    }
    window.open(socialMediaURL, '_blank');
  }

  private popupShare(data: IShareDialogData) {
    return this.dialog
      .open(ShareUrlModalComponent, {
        disableClose: true,
        panelClass: 'share-link-modal',
        data,
      })
      .afterClosed();
  }
}
