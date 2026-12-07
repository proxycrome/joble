import { Component, Input } from '@angular/core';
import { ChatAgentMessage } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { Clipboard } from '@angular/cdk/clipboard';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-message',
  templateUrl: './user-message.component.html',
  styleUrls: ['./user-message.component.scss'],
})
export class UserMessageComponent {
  @Input() message!: ChatAgentMessage;

  constructor(private clipboard: Clipboard, private toast: ToastrService) {}

  copy() {
    this.clipboard.copy(this.message.content);
    this.toast.success('Copied');
  }
}
