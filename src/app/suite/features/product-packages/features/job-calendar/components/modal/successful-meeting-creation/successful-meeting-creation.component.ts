import { Clipboard } from '@angular/cdk/clipboard';
import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { take } from 'rxjs';
import { ShareViaSocialMediaService } from 'src/app/suite/features/shared/services/share-via-social-media.service';
import { environment } from 'src/environments/environments';
import { ShareMeetingComponent } from '../../../../jobble-calendar/modals/share-meeting/share-meeting.component';
import { Router } from '@angular/router';

interface IDialogData {
  link: string;
  type: string;
  operation: string;

}

@Component({
  selector: 'app-successful-meeting-creation',
  templateUrl: './successful-meeting-creation.component.html',
  styleUrls: ['./successful-meeting-creation.component.scss'],
})
export class SuccessfulMeetingCreationComponent {
  updateLink: string = '';
  created: string = '';
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  isExternal: boolean = false;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: IDialogData,
    public dialogRef: MatDialogRef<SuccessfulMeetingCreationComponent>,
    private clipboard: Clipboard,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private router: Router,
    private shareService: ShareViaSocialMediaService
  ) {
    this.updateLink = this.data.link
    
    if(this.data.type == 'External'){
      this.isExternal = true
    }
    
  }

  ngOnInit(): void {
  }
  
  copyMeetingLink() {
    if (this.data?.link) {
      this.clipboard.copy(this.updateLink);
      this.toastr.info('Link copied to clipboard');
    }
  }
  shareMeeting() {
    this.close();
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '35em';
    dialogConfig.maxWidth = '100%';
    dialogConfig.data = {
      url: this.updateLink,
    },
    dialogConfig.panelClass = 'successful-meeting-creation-modal'
    this.dialog.open(ShareMeetingComponent, dialogConfig).afterClosed().subscribe({
              next: res => {
              // this.router.navigate(['/suite/pkg/calendar']);
              }
            });
  }

  gotoMeeting(){
    window.open(this.updateLink, '_blank')
  }

  close(){
    this.dialogRef.close()
  }

  openLink(link: string){
    this.router.navigate([link], {
      queryParams: { activeTab: 'calendar' },
    });
  }
}
