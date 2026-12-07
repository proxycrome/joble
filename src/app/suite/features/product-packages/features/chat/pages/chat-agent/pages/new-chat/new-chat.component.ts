import { Component, NgZone, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AiStore from '@store/ai-avatar.store';
import { finalize, Subject, takeUntil } from 'rxjs';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { TextEditorModule } from 'src/app/suite/features/shared/components/text-editor/text-editor.module';
import { environment } from 'src/environments/environments';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { AiChatAgentService } from 'src/app/suite/features/shared/services/ai-chat-agent.service';
import { Router } from '@angular/router';
import { FormControl, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';

const defaultProfile = {
  username: 'Britney',
  profilePictureUrl: `${environment.assetsImagesBaseUrl}ai-britney.png`,
};

@Component({
  selector: 'app-new-chat',
  templateUrl: './new-chat.component.html',
  styleUrls: ['./new-chat.component.scss'],
  standalone: true,
  imports: [AvatarModule, TextEditorModule, SvgIconComponent],
})
export class NewChatComponent implements OnInit {
  public agent = defaultProfile;
  public inputControl = new FormControl('', [Validators.required]);
  public processing = false;
  public resetEditor = new Subject<void>();
  private unsubscriber = new Subject<void>();

  constructor(
    private readonly chatAgentService: AiChatAgentService,
    private readonly router: Router,
    private readonly store: Store,
    private readonly toast: ToastrService,
    private readonly zone: NgZone
  ) {}

  ngOnInit(): void {
    this.store
      .select(AiStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        if (avatar) {
          this.agent.profilePictureUrl =
            avatar.image_url ?? defaultProfile.profilePictureUrl;
          this.agent.username = avatar.name ?? defaultProfile.username;
        }
      });
  }

  async startConversation() {
    if (this.inputControl.invalid || this.processing) {
      return;
    }

    this.processing = true;
    this.createConversation();
  }

  async uploadDocument() {
    const response = await fetch('assets/templates/joble.pdf');

    if (response.status !== 200) {
      this.processing = false;
      this.toast.error('Failed to initialize conversation', 'Oops!!!');
    }

    const file = new File([await response.blob()], 'joble.pdf');
    this.chatAgentService
      .uploadDocument([file], ['Joble', 'Productivity', 'Tool'])
      .subscribe({
        next: () => {
          this.createConversation();
        },
        error: () => {
          this.processing = false;
          this.toast.error('Failed to establish conversation', 'Oops!!!');
        },
      });
  }

  createConversation() {
    const title = this.inputControl.value || '';
    this.resetEditor.next();
    this.chatAgentService
      .startConversation(title.slice(0, 100))
      .pipe(finalize(() => (this.processing = false)))
      .subscribe({
        next: (response) => {
          this.zone.run(() => {
            this.router.navigateByUrl(`${CHAT_BASE_URL}/agent/${response.id}`);
          });
        },
        error: (err) => {
          console.log(err);
          this.toast.error('Failed to start conversation', 'Oops!!!');
        },
      });
  }
}
