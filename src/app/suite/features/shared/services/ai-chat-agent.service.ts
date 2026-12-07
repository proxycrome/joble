import { HttpBackend, HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Signal } from '@angular/core';
import { environment } from 'src/environments/environments';
import { UserModel } from '../models/user/user.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import {
  ChatAgentConversation,
  ChatAgentConversationRequest,
  ChatAgentDocumentUploadResponse,
  ChatAgentMessage,
  ChatAgentMessageRequest,
  ChatAgentMessageResponse,
} from '../models/ai-agent/chat-agent.interfaces';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AiChatAgentService {
  private http: HttpClient;
  private headers: HttpHeaders;
  private API_URL: string;
  private currentUser: Signal<UserModel | null | undefined>;
  private newPrompt = new BehaviorSubject<string | null>(null);
  public newPrompt$ = this.newPrompt.asObservable();

  private get userIdentity() {
    return {
      business_id: this.currentUser()?.userCompany.TenantId!,
      user_id: this.currentUser()?.Id!,
    };
  }

  constructor(private httpBackend: HttpBackend, private store: Store) {
    this.http = new HttpClient(this.httpBackend);
    this.API_URL = environment.CHAT_AGENT_BASE_URL;
    this.headers = new HttpHeaders({
      api_key: environment.CHAT_AGENT_API_KEY, // Use your secret key here
      // 'Content-Type': 'application/json', //'application/x-www-form-urlencoded',
    });
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  startConversation(title: string) {
    const request: ChatAgentConversationRequest = {
      title,
      ...this.userIdentity,
    };
    return this.http
      .post<ChatAgentConversation>(
        `${this.API_URL}/api/v1/chat/conversations`,
        request,
        { headers: this.headers }
      )
      .pipe(
        tap((response) => {
          this.newPrompt.next(response.title);
        })
      );
  }

  fetchConversations(
    skip = 0,
    limit = 100,
    filters: {
      status?: 'active' | 'inactive';
      search_title?: string;
      search_content?: string;
    } = {}
  ) {
    const params: Record<string, number | string> = {
      skip,
      limit,
      ...this.userIdentity,
    };

    if (filters.status) params['status'] = filters.status;
    if (filters.search_title) params['search_title'] = filters.search_title;
    if (filters.search_content) {
      params['search_content'] = filters.search_content;
    }

    return this.http.get<{
      conversations: ChatAgentConversation[];
      page: number;
      per_page: number;
      total: number;
      total_pages: number;
    }>(`${this.API_URL}/api/v1/chat/conversations`, {
      params,
      headers: this.headers,
    });
  }

  fetchConversationById(conversation_id: string) {
    const params: Record<string, number | string> = {
      ...this.userIdentity,
    };

    return this.http.get<ChatAgentConversation>(
      `${this.API_URL}/api/v1/chat/conversations/${conversation_id}`,
      {
        params,
        headers: this.headers,
      }
    );
  }

  sendPrompt(request: ChatAgentMessageRequest) {
    return this.http.post<ChatAgentMessageResponse>(
      `${this.API_URL}/api/v1/chat`,
      {
        ...request,
        business_id: this.currentUser()?.userCompany.TenantId!,
        user_id: this.currentUser()?.Id!,
      },
      { headers: this.headers }
    );
  }

  clearPrompt() {
    this.newPrompt.next(null);
  }

  knowledgeBaseStats() {
    return this.http.get(`${this.API_URL}/api/v1/chat/knowledge-base/stats`, {
      params: { ...this.userIdentity },
      headers: this.headers,
    });
  }

  uploadDocument(files: File[], tags: string[] = []) {
    const formData = new FormData();
    formData.append('user_id', this.userIdentity.user_id);
    formData.append('business_id', this.userIdentity.business_id);

    for (const file of files) {
      formData.append('files', file);
    }

    for (const tag of tags) {
      formData.append('tags', tag);
    }

    return this.http.post<ChatAgentDocumentUploadResponse>(
      `${this.API_URL}/api/v1/documents/upload`,
      formData,
      {
        headers: this.headers,
        reportProgress: true,
        observe: 'events',
        // responseType: 'json',
      }
    );
  }

  deleteConversation(id: string) {
    return this.http.delete<ChatAgentMessageResponse>(
      `${this.API_URL}/api/v1/chat/conversations/${id}`,
      { headers: this.headers, params: { ...this.userIdentity } }
    );
  }

  updateConversation(conversation_id: string, request: { title: string }) {
    return this.http.put<ChatAgentMessageResponse>(
      `${this.API_URL}/api/v1/chat/conversations/${conversation_id}/title`,
      request,
      { headers: this.headers, params: { ...this.userIdentity } }
    );
  }
}
