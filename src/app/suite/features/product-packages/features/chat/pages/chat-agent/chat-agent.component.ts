import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { fetchChatAgentConversations } from '@store/ai-chat-agent.store';

@Component({
  selector: 'app-chat-agent',
  templateUrl: './chat-agent.component.html',
  styleUrls: ['./chat-agent.component.scss'],
  standalone: true,
  imports: [RouterOutlet],
})
export class ChatAgentComponent {
  constructor(private store: Store) {}
}
