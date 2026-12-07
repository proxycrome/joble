import { Clipboard } from '@angular/cdk/clipboard';
import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { take } from 'rxjs';
import { IShareDialogData, SocialMediaPlatform } from 'src/app/suite/features/shared/models/others/social-media.model';
import { ShareViaSocialMediaService } from 'src/app/suite/features/shared/services/share-via-social-media.service';
import { environment } from 'src/environments/environments';

interface IDialogData {
  link: string;
  type: string
}
@Component({
  selector: 'app-share-meeting',
  templateUrl: './share-meeting.component.html',
  styleUrls: ['./share-meeting.component.scss']
})
export class ShareMeetingComponent {
  updateLink: string = '';
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  socials = [
    // {
    //   title: 'Embed',
    //   img: 'assets/icons/share/embed.svg',
    //   type: 'embed',
    // },
    {
      title: 'WhatsApp',
      img: 'assets/icons/share/whatsapp.svg',
      type: 'whatsAp',
    },
    {
      title: 'Facebook',
      img: 'assets/icons/share/facebook.svg',
      type: 'facebook',
    },
    {
      title: 'Twitter',
      img: 'assets/icons/share/twitter.svg',
      type: 'twitter',
    },
    {
      title: 'Email',
      img: 'assets/icons/share/email.svg',
      type: 'email',
    },
    // {
    //   title: 'Reddit',
    //   img: 'assets/icons/share/reddit.svg',
    //   type: 'reddit',
    // }
  ]
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: IShareDialogData,
    public dialogRef: MatDialogRef<ShareMeetingComponent>,
    private clipboard: Clipboard,
    private toastr: ToastrService,
    private shareService: ShareViaSocialMediaService
  ) {
    this.data.text = 'Hi, sharing this meeting link with you';
    this.data.title = 'JobPro';
    this.updateLink = this.data?.url;
  }

  copyMeetingLink() {
    if (this.data?.url) {
      this.clipboard.copy(this.updateLink);
      this.toastr.info('Link copied to clipboard');
    }
  }

  close(){
    this.dialogRef.close()
  }

  gotoMeeting(){
    window.open(this.data?.url, '_blank')
  }

  shareCampaign(socialMedia: string) {
    let socialMediaURL = '';

    switch (socialMedia) {
      case 'facebook':
        socialMediaURL = `https://facebook.com/sharer.php?u=${this.data?.url}`;
        break;
      case 'whatsapp':
        socialMediaURL = `https://api.whatsapp.com/send?text=${this.data?.text}%0D%0A${this.data?.url}`;
        break;
      case 'linkedin':
        socialMediaURL = `https://www.linkedin.com/shareArticle?url=${this.data?.url}&summary=${this.data?.text}&title=${this.data?.title}&source=JobPro`;
        break;
      case 'telegram':
        socialMediaURL = `https://telegram.me/share/url?url=${this.data?.url}&text=${this.data?.text}`;
        break;
      case 'twitter':
        socialMediaURL = `https://twitter.com/intent/tweet?url=${this.data?.url}&text=${this.data?.text}&hashtags=JobPro`;
        break;
      case 'email':
        socialMediaURL = `mailto:?subject=${this.data?.title}&body=${this.data?.text}%0D%0A${this.data?.url}`;
        break;
    }
    window.open(socialMediaURL, '_blank');
  }
}
