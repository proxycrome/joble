import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ParticipantEfficiencyScoreComponent } from '../../components/participant-efficiency-score/participant-efficiency-score.component';
import { environment } from 'src/environments/environments';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import * as htmlToImage from 'html-to-image';
import FileSaver from 'file-saver';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { Subject, takeUntil } from 'rxjs';
import { MatDialogRef } from '@angular/material/dialog';

enum ShareModes {
  Download,
  WhatsApp,
  Facebook,
  Twitter,
  Email,
}
@Component({
  selector: 'app-efficiency-score-sharer',
  standalone: true,
  imports: [
    CommonModule,
    ParticipantEfficiencyScoreComponent,
    MatProgressSpinnerModule,
  ],
  templateUrl: './efficiency-score-sharer.component.html',
  styleUrls: ['./efficiency-score-sharer.component.scss'],
})
export class EfficiencyScoreSharerComponent implements OnInit, OnDestroy {
  @ViewChild('efficiencyScore', { static: true })
  efficiencyScore!: ElementRef<HTMLElement>;

  public readonly iconBaseUrl = environment.assetsIconsBaseUrl;
  public readonly options = [
    {
      title: 'Download',
      mode: ShareModes.Download,
      icon: 'download.svg',
      color: '#E7E7E7',
    },
    {
      title: 'Whatsapp',
      mode: ShareModes.WhatsApp,
      icon: 'whatsapp-white.svg',
      color: '#65D072',
    },
    {
      title: 'Facebook',
      mode: ShareModes.Facebook,
      icon: 'facebook-white.svg',
      color: '#425893',
    },
    {
      title: 'Twitter',
      mode: ShareModes.Twitter,
      icon: 'twitter-white.svg',
      color: '#4D9FEB',
    },
    {
      title: 'Email',
      mode: ShareModes.Email,
      icon: 'mail-white.svg',
      color: '#888888',
    },
  ];
  public ShareModes = ShareModes;
  public isDownloading = false;
  public currentUser?: UserModel | null;
  private unsubscriber = new Subject<void>();

  constructor(
    private readonly dialogRef: MatDialogRef<EfficiencyScoreSharerComponent>,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectCurrentUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.currentUser = user;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  close() {
    this.dialogRef.close();
  }

  share(mode: ShareModes) {
    switch (mode) {
      case ShareModes.Download:
        this.download();
        break;
      case ShareModes.Email:
        break;
      case ShareModes.Facebook:
        break;
      case ShareModes.Twitter:
        break;
      case ShareModes.WhatsApp:
        break;
    }
  }

  download() {
    if (this.isDownloading) return;
    this.isDownloading = true;

    htmlToImage
      .toBlob(this.efficiencyScore.nativeElement)
      .then((blob) => {
        const username = `${this.currentUser?.userProfile.FirstName ?? ''} ${
          this.currentUser?.userProfile.LastName ?? ''
        }`
          .trim()
          .toLowerCase()
          .split(' ')
          .join('-');
        const filename = `${username}-meeting-efficiency-score-joble-app.png`;
        if (blob) {
          if (window.saveAs) {
            window.saveAs(blob, filename);
          } else {
            FileSaver.saveAs(blob, filename);
          }
        } else {
        }
      })
      .finally(() => {
        this.isDownloading = false;
      });
  }

  socialSharer(data: any) {}
}
