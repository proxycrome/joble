import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { ChatFeedComponent } from '../../chat-feed/chat-feed.component';
import { ChatUser } from '../../../model/interfaces';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import * as ChatUserStore from '@store/chat-user.store/chat-user.select';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import * as TeamMemberStore from '@store/team-member.store';
import { JobChatDashboardMainViews } from '../../../model/job-chat-dashboard-views';
import { NavigationEnd, Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { ChatSocketService } from '../../../services/chat.socket.service';
import { UserChatProfileComponent } from 'src/app/suite/features/shared/components/chat/components/user-chat-profile/user-chat-profile.component';
import { selectChatSidebarByChatId } from '@store/chat-sidebar.store/chat-sidebar.selector';
import {
  ChatSidebar,
  ChatSidebarModes,
} from 'src/app/suite/features/shared/models/chat';
import { ChatDetailsComponent } from 'src/app/suite/features/shared/components/chat/components/chat-details/chat-details.component';
import { RolesAccessComponent } from '../../../pages/ai-wiki/components/roles-access/roles-access.component';
import { AiWikiModule } from '../../../pages/ai-wiki/ai-wiki.module';
import { AiWikiService } from 'src/app/suite/features/shared/services/ai-wiki.service';
import { TeamModel } from 'src/app/suite/features/shared/models/team/team.model';
import { WikiSidebar } from 'src/app/suite/features/shared/models/wiki';

@Component({
  imports: [
    CommonModule,
    ChatFeedComponent,
    UserChatProfileComponent,
    ChatDetailsComponent,
    RolesAccessComponent,
    AiWikiModule,
  ],
  standalone: true,
  selector: 'app-chat-main-layout',
  templateUrl: './chat-main-layout.component.html',
  styleUrls: ['./chat-main-layout.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ChatMainLayoutComponent implements OnInit, OnDestroy {
  user?: ChatUser;
  teamMembers: TeamMemberModel[] = [];
  unsubscriber = new Subject<void>();
  views = {
    sidebar: false,
    main: false,
  };
  sidebar?: ChatSidebar;
  ChatSidebarModes = ChatSidebarModes;
  selectedDepartments: string[] = [];
  WikiSidebar = WikiSidebar;

  constructor(
    private aiWikiService: AiWikiService,
    private chatSocketService: ChatSocketService,
    private router: Router,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(ChatUserStore.selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => (this.user = user));

    this.store
      .select(TeamMemberStore.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => (this.teamMembers = members));

    this.router.events.pipe(takeUntil(this.unsubscriber)).subscribe((event) => {
      if (event instanceof NavigationEnd) this.initView();
    });

    this.chatSocketService.activeChatId$.subscribe((id) => {
      this.store.select(selectChatSidebarByChatId(id)).subscribe((sidebar) => {
        this.sidebar = sidebar;
      });
    });

    this.aiWikiService.departmentAccess$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((access) => {
        this.selectedDepartments = access;
      });

    this.initView();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get isReady() {
    return this.user && this.teamMembers.length > 0;
  }

  initView() {
    if (this.router.url === CHAT_BASE_URL) {
      const activeChatId = this.chatSocketService.activeChatId;
      if (activeChatId) {
        this.router.navigate([CHAT_BASE_URL, activeChatId]);
        this.setView(JobChatDashboardMainViews.Main);
      } else {
        this.setView(JobChatDashboardMainViews.Sidebar);
      }
    } else {
      this.setView(JobChatDashboardMainViews.Main);
    }
  }

  setView(mode: JobChatDashboardMainViews) {
    this.views.main = mode === JobChatDashboardMainViews.Main;
    this.views.sidebar = mode === JobChatDashboardMainViews.Sidebar;
  }

  onSelectDepartment(access: string[]) {
    this.selectedDepartments = access;
  }
}
