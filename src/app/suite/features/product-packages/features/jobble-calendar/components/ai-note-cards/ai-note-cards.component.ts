import { Component, Input } from '@angular/core';
import FileSaver from 'file-saver';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { AIMeetingNote } from 'src/app/suite/features/shared/models/transcript';
import { TranscriptService } from 'src/app/suite/features/shared/services/transcript.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-ai-note-cards',
  templateUrl: './ai-note-cards.component.html',
  styleUrls: ['./ai-note-cards.component.scss'],
})
export class AiNoteCardsComponent {
  @Input() note!: AIMeetingNote;
  @Input() title?: string;
  @Input() rtcID?: string;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  processing = false;

  constructor(
    private readonly transcriptService: TranscriptService,
    private readonly toastr: ToastrService
  ) {}

  download() {
    if (this.processing) return;

    this.processing = true;
    this.transcriptService
      .downloadMeetingNote(this.rtcID!, this.note.note_id)
      .subscribe({
        next: (response) => {
          this.processing = false;
          if (response instanceof Blob) {
            FileSaver.saveAs(response);
            return;
          }
          if (!response.success) {
            this.toastr.error(response.error);
          }
        },
        error: (err) => {
          this.processing = false;
          this.toastr.error(httpErrorMessage(err), 'Oops');
        },
      });
  }
}
