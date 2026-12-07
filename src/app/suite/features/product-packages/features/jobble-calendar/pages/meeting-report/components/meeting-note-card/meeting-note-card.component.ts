import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MeetingNote } from 'src/app/suite/features/shared/models/meeting';
import { environment } from 'src/environments/environments';
import { ToastrService } from 'ngx-toastr';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { selectCurrentUser } from '@store/auth.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';
import { MatDialog } from '@angular/material/dialog';
import { NoteMailerComponent } from '../../modals/note-mailer/note-mailer.component';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import FileSaver from 'file-saver';

@Component({
  selector: 'app-meeting-note-card',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule, SharedAvatarModule],
  templateUrl: './meeting-note-card.component.html',
  styleUrls: ['./meeting-note-card.component.scss'],
})
export class MeetingNoteCardComponent implements OnInit, OnDestroy {
  @Input() note!: MeetingNote;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  processing = false;
  currentUser?: UserModel | null;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private dialog: MatDialog,
    private readonly meetingService: MeetingService,
    private readonly toastr: ToastrService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((user) => {
        this.currentUser = user;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  get profile() {
    if (!this.currentUser || !this.currentUser.userProfile) return null;
    return this.currentUser.userProfile;
  }

  get username() {
    if (!this.profile) return '';
    return `${this.profile.FirstName} ${this.profile.LastName}`;
  }

  get picture() {
    if (!this.profile) return '';
    return this.profile.ProfilePictureUrl;
  }

  get initial() {
    return this.username
      .split(' ')
      .slice(0, 2)
      .map((d) => d[0])
      .join('');
  }

  download() {
    // if (this.processing) return;

    // this.processing = true;
    // this.meetingService.downloadMeetingNote(this.note.Id).subscribe({
    //   next: (note) => {
    //     if (note instanceof Blob) {
    //       FileSaver.saveAs(note, 'meeting-note.pdf');
    //     }
    //   },
    //   error: (err) => {
    //     this.toastr.error(httpErrorMessage(err), 'Oops');
    //   },
    // });
    this.createPDF();
  }

  onSendEmail() {
    this.dialog.open(NoteMailerComponent, { maxWidth: 700, data: this.note });
  }

  createPDF() {
    // CREATE A WINDOW OBJECT.
    var win = window.open('', '', 'height=700,width=700');

    if (win) {
      const style = document.createElement('style');
      style.innerHTML = ` 
      @media print{
          body {
            -webkit-print-color-adjust: exact;
          }
        }

        @page { size: auto;  margin: 0mm; }

      body * {
        margin: 10px;
        padding: 0;
        box-sizing: border-box;
        font-size: 15px;
         font-family: 'Inter', sans-serif;
      }

      .header {
        height: 120px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-radius: 16px;
        background: linear-gradient(180deg, #4a148c 0%, #1a237e 100%) !important;
        background-color: #4a148c;
        padding-left: 56px;
        overflow-x: hidden;
        background-position: center;
        background-size: contain;
        margin-bottom: 10px;
      }

      .header .title {
        color: #fff;
        text-align: center;
        font-family: 'DM Sans', sans-serif;
        font-size: 30px;
        font-style: normal;
        font-weight: 700;
        line-height: 103.7%;
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      .title {
        font-size: 25px;
        font-weight: 700;
        font-family: 'Inter', sans-serif;
        margin-bottom: 0;
      }

      .d-flex {
        display: flex;
      }

      .gap-1 {
        gap: 10px;
      }

      .mb-1 {
        margin-bottom: 10px;
      }

      .mb-2 {
        margin-bottom: 10px;
      }

      .align-items-center {
        align-items: center;
      }`;
      win.document.title =
        `${this.username}-personal-note-on-${this.note.Meeting.Name}`
          .toLowerCase()
          .split(' ')
          .join('-');
      win.document.head.appendChild(style);
      win.document.body.innerHTML = `<div class="header mb-2">
      <img
        src="data:image/png;base64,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"
        alt=""
      />
      <p class="title">Personal Note</p>
      <span></span>
    </div>
    <div class="main"> ${this.note.Notes}</div>
     `;

      setTimeout(() => {
        win?.print();
        win?.close();
      }, 100);
    }
  }
}
