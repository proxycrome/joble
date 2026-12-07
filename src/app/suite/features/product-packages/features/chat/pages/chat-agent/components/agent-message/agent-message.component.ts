import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ChatAgentMessage } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { marked } from 'marked';
import { Clipboard } from '@angular/cdk/clipboard';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-agent-message',
  templateUrl: './agent-message.component.html',
  styleUrls: ['./agent-message.component.scss'],
})
export class AgentMessageComponent implements OnChanges {
  @Input() message!: ChatAgentMessage;

  public content = '';
  constructor(
    private readonly clipboard: Clipboard,
    private readonly toast: ToastrService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    const messageChange = changes['message'];
    if (messageChange) {
      const message = messageChange.currentValue;
      marked.parse(message.content, { async: true }).then((result) => {
        this.content = result;
      });
    }
  }

  copy() {
    this.clipboard.copy(this.content);
    this.toast.success('Copied');
  }
}
