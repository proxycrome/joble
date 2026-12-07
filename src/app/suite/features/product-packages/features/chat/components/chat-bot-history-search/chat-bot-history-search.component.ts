import { Component, OnInit, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { Store } from '@ngrx/store';
import { debounceTime, Subject } from 'rxjs';
import { ChatAgentConversation } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { AiChatAgentService } from 'src/app/suite/features/shared/services/ai-chat-agent.service';
import moment from 'moment';
import { TimeFromNowPipe } from 'src/app/suite/features/shared/pipes/time-from-now.pipe';
import { SafePipe } from 'src/app/suite/features/shared/pipes/safe.pipe';

@Component({
  selector: 'app-chat-bot-history-search',
  standalone: true,
  imports: [
    CommonModule,
    FormElementsModule,
    SvgIconComponent,
    MatDialogModule,
    TimeFromNowPipe,
    SafePipe,
  ],
  templateUrl: './chat-bot-history-search.component.html',
  styleUrls: ['./chat-bot-history-search.component.scss'],
})
export class ChatBotHistorySearchComponent implements OnInit {
  public search$ = new Subject<string>();
  public skip = 0;
  public searchTerm = '';
  public conversationGroup: Record<number, ChatAgentConversation[]> = {};
  public conversationGroupKeys: number[] = [];

  constructor(
    private dialogRef: MatDialogRef<ChatBotHistorySearchComponent>,
    private readonly router: Router,
    private readonly store: Store,
    private chatAgentService: AiChatAgentService
  ) {}

  ngOnInit(): void {
    this.search$.pipe(debounceTime(100)).subscribe((term: string) => {
      this.searchTerm = term;
      this.conversationGroup = {};
      this.conversationGroupKeys = [];
      this.getConversations();
    });
  }

  newChat() {
    this.dialogRef.close();
    this.router.navigateByUrl(`${CHAT_BASE_URL}/agent`);
  }

  search(term: string) {
    this.search$.next(term);
  }

  getConversations(skip = 0) {
    this.chatAgentService
      .fetchConversations(skip, 20, {
        search_content: this.searchTerm,
        search_title: this.searchTerm,
      })
      .subscribe({
        next: (response) => {
          response.conversations.forEach((conversation) => {
            const timestamp = moment(conversation.created_at)
              .startOf('day')
              .valueOf();
            this.conversationGroup[timestamp] =
              this.conversationGroup[timestamp] || [];
            this.conversationGroup[timestamp].push(conversation);
            this.conversationGroupKeys = Object.keys(this.conversationGroup)
              .map((d) => Number(d))
              .sort((a, b) => b - a);
            console.log(this.conversationGroup);
          });
        },
        error: (error) => {},
      });
  }

  goto(conversation: ChatAgentConversation) {
    this.dialogRef.close();
    this.router.navigateByUrl(`${CHAT_BASE_URL}/agent/${conversation.id}`);
  }
}
