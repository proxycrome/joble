import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  AppIntegration,
  IntegrationConnectorViews,
} from '../../../../models/integration';
import { environment } from 'src/environments/environments';
import { AvatarModule } from '../../../../components/avatar/avatar.module';
import { UserModel } from '../../../../models/user/user.model';
import * as AuthActions from '@store/auth.store';
import { Store } from '@ngrx/store';

@Component({
  selector: 'app-integration-connector',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './integration-connector.component.html',
  styleUrls: ['./integration-connector.component.scss'],
})
export class IntegrationConnectorComponent implements OnInit {
  public appProfiles: { username: string; profilePictureUrl: string }[] = [];
  public currentUser?: UserModel | null;
  public profile?: { username: string; profilePictureUrl: string };
  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public views = { isMain: false, isReview: false };
  public accessList = [
    'Upload, rename, or delete files in your account.',
    'Access to your email address, name, and picture.',
    'Create notifications on your dashboard.',
    'Change your settings.',
  ];
  public processing = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: AppIntegration,
    private dialogRef: MatDialogRef<IntegrationConnectorComponent>,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.appProfiles = [
      {
        username: environment.appName,
        profilePictureUrl: `${environment.assetsIconsBaseUrl}/joble-circle-blue.svg`,
      },
      {
        username: this.data.title,
        profilePictureUrl: `${environment.assetsIconsBaseUrl}${this.data.icon}`,
      },
    ];

    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
        this.profile = {
          username: `${currentUser?.userProfile?.FirstName ?? ''} ${
            currentUser?.userProfile?.LastName ?? ''
          }`.trim(),
          profilePictureUrl: currentUser?.userProfile?.ProfilePictureUrl ?? '',
        };
      });
    this.setView(IntegrationConnectorViews.Main);
  }

  close() {
    this.dialogRef.close();
  }

  setView(mode: IntegrationConnectorViews) {
    this.views.isMain = mode === IntegrationConnectorViews.Main;
    this.views.isReview = mode === IntegrationConnectorViews.Review;
  }

  review() {
    this.setView(IntegrationConnectorViews.Review);
  }

  connect() {
    if (this.processing) return;

    this.processing = true;
    setTimeout(() => {
      this.processing = false;
    }, 2000);
  }
}
