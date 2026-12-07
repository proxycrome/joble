import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AiStore from '@store/ai-avatar.store';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';

const defaultProfile = {
  username: 'Britney',
  profilePictureUrl: `${environment.assetsImagesBaseUrl}ai-britney.png`,
};
@Component({
  selector: 'app-ai-avatar',
  templateUrl: './ai-avatar.component.html',
  styleUrls: ['./ai-avatar.component.scss'],
})
export class AiAvatarComponent implements OnInit, OnDestroy {
  @Input() size = 30;
  @Input() innerBackgroundColor?: string;
  @Input() backgroundColor?: string;
  profile: { username: string; profilePictureUrl?: string } = defaultProfile;
  unsubscriber = new Subject<void>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.store
      .select(AiStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        if (avatar) {
          this.profile.profilePictureUrl =
            avatar.image_url ?? defaultProfile.profilePictureUrl;
          this.profile.username = avatar.name ?? defaultProfile.username;
        }
      });
    this.store.dispatch(AiStore.fetchAvatarCharacter());
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }
}
