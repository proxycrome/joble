import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MeetingDetailsComponent } from './meeting-details.component';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { ShareMeetingModule } from '../share-meeting/share-meeting.module';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [MeetingDetailsComponent],
  exports: [MeetingDetailsComponent],
  imports: [
    CommonModule,
    ClipboardModule,
    NgMaterialModule,
    ShareMeetingModule,
    RouterModule,
  ],
})
export class MeetingDetailsModule {}
