import { HighchartsChartModule } from 'highcharts-angular';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShareMeetingComponent } from './share-meeting.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { EventDetailComponent } from '../../pages/calendar-dashboard/children/ai-chat-bot/event-detail/event-detail.component';
import { RouterModule } from '@angular/router';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';
import { FileModule } from '../../../../../shared/components/file/file.module';
import { AttachmentCardComponent } from '../../components/attachment-card/attachment-card.component';
import { MemberChipComponent } from '../../components/member-chip/member-chip.component';
import { BookedMeetingFaqComponent } from '../../components/booked-meeting-faq/booked-meeting-faq.component';
import { ProposalActionsComponent } from '../../components/proposal-actions/proposal-actions.component';
import { NoteAttachmentCardComponent } from '../../components/note-attachment-card/note-attachment-card.component';
import { CircleProgressBarComponent } from 'src/app/suite/features/shared/components/circle-progress-bar/circle-progress-bar.component';

@NgModule({
  declarations: [ShareMeetingComponent, EventDetailComponent],
  exports: [ShareMeetingComponent, EventDetailComponent],
  imports: [
    CommonModule,
    NgMaterialModule,
    HighchartsChartModule,
    RouterModule,
    SharedAvatarModule,
    FileModule,
    AttachmentCardComponent,
    MemberChipComponent,
    BookedMeetingFaqComponent,
    ProposalActionsComponent,
    NoteAttachmentCardComponent,
    CircleProgressBarComponent,
  ],
})
export class ShareMeetingModule {}
