import { Clipboard } from '@angular/cdk/clipboard';
import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { SHARE_ON_SOCIAL_MEDIA_LIST } from '../../constants/social-media.constant';
import {
  IShareDialogData,
  SocialMediaPlatform,
} from '../../models/others/social-media.model';
import { ShareViaSocialMediaService } from '../../services/share-via-social-media.service';

@Component({
  selector: 'app-share-url-modal',
  templateUrl: './share-url-modal.component.html',
  styleUrls: ['./share-url-modal.component.scss'],
})
export class ShareUrlModalComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: IShareDialogData,
    public dialogRef: MatDialogRef<ShareUrlModalComponent>,
    private clipboard: Clipboard,
    private toastr: ToastrService,
    private shareService: ShareViaSocialMediaService
  ) {}

  readonly socialMediaList = SHARE_ON_SOCIAL_MEDIA_LIST;

  shareCampaign(id: SocialMediaPlatform): void {
    this.shareService.shareCampaign(
      id,
      this.data.url,
      this.data.text,
      this.data.title
    );
    this.closeModal(id);
  }

  copyCampaign(): void {
    if (this.data?.url) {
      this.clipboard.copy(this.data.url);
      this.toastr.info('Link copied to clipboard');
    }
  }

  closeModal(res?: SocialMediaPlatform) {
    this.dialogRef.close();
  }
}
