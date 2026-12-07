import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileDto } from '../../../chat/model/interfaces';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { FileModule } from 'src/app/suite/features/shared/components/file/file.module';
import { environment } from 'src/environments/environments';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-attachment-card',
  standalone: true,
  imports: [CommonModule, FileModule, MatProgressSpinnerModule],
  templateUrl: './attachment-card.component.html',
  styleUrls: ['./attachment-card.component.scss'],
})
export class AttachmentCardComponent implements OnInit {
  @Input({ required: true }) src!: string;
  @Input() meetingID?: string | null;
  @Input() isEdit = false;
  @Output() deleted = new EventEmitter<string>();

  public attachment!: FileDto;
  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public processing = false;
  public filename = '';

  constructor(
    private readonly meetingService: MeetingService,
    private readonly toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.normalizeAttachment();
  }

  normalizeAttachment() {
    const urlObj = new URL(this.src);
    const originalname = urlObj.pathname.substring(1);
    const filePath = originalname.split('-');
    const filename =
      filePath.length > 0 ? filePath.slice(1).join('-') : filePath.join('-');

    console.log(originalname);
    this.filename = originalname;
    this.attachment = {
      filename,
      originalname: filename,
      size: 0,
      type: '',
      url: this.src,
    };
  }

  deleteDocument() {
    const MeetingId = this.meetingID;
    if (!MeetingId) return;
    if (this.processing) return;

    this.processing = true;
    this.meetingService
      .deleteDocument({ MeetingId, FileName: this.filename })
      .subscribe({
        next: (response) => {
          this.processing = false;
          this.deleted.emit(this.src);
        },
        error: () => {
          this.processing = false;
          this.toastr.error('Failed to delete attachment');
        },
      });
  }
}
