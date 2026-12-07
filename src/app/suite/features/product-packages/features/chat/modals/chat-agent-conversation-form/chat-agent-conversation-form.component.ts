import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { ChatAgentConversation } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { AiChatAgentService } from 'src/app/suite/features/shared/services/ai-chat-agent.service';
import { finalize } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Store } from '@ngrx/store';
import { updateChatAgentConversation } from '@store/ai-chat-agent.store';

@Component({
  selector: 'app-chat-agent-conversation-form',
  standalone: true,
  imports: [
    CommonModule,
    SvgIconComponent,
    MatFormFieldModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './chat-agent-conversation-form.component.html',
  styleUrls: ['./chat-agent-conversation-form.component.scss'],
})
export class ChatAgentConversationFormComponent {
  public form = new FormGroup({
    title: new FormControl('', [Validators.required]),
  });
  public processing = false;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { conversation: ChatAgentConversation },
    private readonly dialogRef: MatDialogRef<ChatAgentConversationFormComponent>,
    private readonly chatAgentService: AiChatAgentService,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {
    const div = document.createElement('div');
    div.innerHTML = this.data.conversation.title;
    this.form.patchValue({ title: div.textContent });
  }

  save() {
    if (this.processing) return;

    this.processing = true;
    this.chatAgentService
      .updateConversation(this.data.conversation.id, {
        title: this.form.value.title!,
      })
      .pipe(finalize(() => (this.processing = false)))
      .subscribe({
        next: (response) => {
          this.dialogRef.close();
          this.store.dispatch(
            updateChatAgentConversation({
              update: {
                id: this.data.conversation.id,
                changes: { title: this.form.value.title! },
              },
            })
          );
          this.toast.success('Title updated successfully');
        },
        error: () => {
          this.toast.error('Failed to rename conversation');
        },
      });
  }
}
