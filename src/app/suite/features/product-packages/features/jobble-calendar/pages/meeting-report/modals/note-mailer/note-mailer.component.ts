import { Component, Inject, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  MatChipEditedEvent,
  MatChipInputEvent,
  MatChipsModule,
} from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { TextEditorModule } from 'src/app/suite/features/shared/components/text-editor/text-editor.module';
import { FormControl, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { MeetingNote } from 'src/app/suite/features/shared/models/meeting';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

const EmailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
@Component({
  selector: 'app-note-mailer',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatIconModule,
    TextEditorModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './note-mailer.component.html',
  styleUrls: ['./note-mailer.component.scss'],
})
export class NoteMailerComponent implements OnInit {
  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  announcer = inject(LiveAnnouncer);
  public emails: string[] = [];
  public addOnBlur = true;
  public noteControl = new FormControl('');
  public isSending = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: MeetingNote,
    private dialogRef: MatDialogRef<NoteMailerComponent>,
    private readonly meetingService: MeetingService,
    private readonly toastr: ToastrService
  ) {}

  ngOnInit(): void {
    console.log(this.data);
    this.noteControl.patchValue(this.data.Notes);
  }

  addEmail(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();

    // Add Email
    if (EmailPattern.exec(value)) {
      this.emails.push(value);
    }

    // Clear the input value
    event.chipInput!.clear();
  }

  removeEmail(value: string): void {
    const index = this.emails.indexOf(value);

    if (index >= 0) {
      this.emails.splice(index, 1);

      this.announcer.announce(`Removed ${value}`);
    }
  }

  editEmail(oldValue: string, event: MatChipEditedEvent) {
    const value = event.value.trim();

    // Remove fruit if it no longer has a name
    if (!value) {
      this.removeEmail(oldValue);
      return;
    }

    // Edit existing fruit
    const index = this.emails.indexOf(oldValue);
    if (index >= 0) {
      this.emails[index] = value;
    }
  }

  get isValid() {
    return this.emails.length > 0 && !!this.noteControl.value;
  }

  close() {
    this.dialogRef.close();
  }

  sendEmail() {
    if (this.isSending || !this.isValid) return;
    const MeetingNotes = this.noteControl.value!;
    this.isSending = true;
    this.meetingService
      .sendMeetingNoteAsEmail({
        Emails: this.emails,
        MeetingId: this.data.Id,
        MeetingNotes,
      })
      .subscribe({
        next: (response) => {
          this.close();
          this.toastr.success('Sent');
        },
        error: (err) => {
          this.toastr.error(httpErrorMessage(err), 'Oops');
        },
      });
  }
}
