import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  Signal,
  ViewChild,
} from '@angular/core';
import { ChatSocketService } from '../../services/chat.socket.service';
import {
  Chat,
  CHAT_EVENTS,
  ChatMessage,
  ChatPayload,
  ChatUser,
  FileDto,
} from '../../model/interfaces';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { BehaviorSubject, combineLatest, Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { MatDialog } from '@angular/material/dialog';
import { DocumentUploaderComponent } from './components/document-uploader/document-uploader.component';
import { AIWikiMessage } from './models/ai-wiki-message';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { Store } from '@ngrx/store';
import {
  addToSidebar,
  removeFromSidebar,
  selectChatSidebarByChatId,
} from '@store/chat-sidebar.store';
import { ChatSidebarModes } from 'src/app/suite/features/shared/models/chat';
import { WikiService } from 'src/app/suite/features/shared/services/wiki.service';
import {
  fetchWikiBatchFiles,
  selectAllWikiBatchFiles,
  selectWikiBatchFilesPage,
  selectWikiBatchFilesSortBy,
} from '@store/wiki-batch-file';
import {
  AddWikiTextContentRequest,
  WikiBatchFile,
  WikiFileType,
  WikiSidebar,
} from 'src/app/suite/features/shared/models/wiki';
import {
  selectCurrentUser,
  selectHasAccessToWiki,
  selectIsCurrentUserAdmin,
} from '@store/auth.store';
import { AiWikiService } from 'src/app/suite/features/shared/services/ai-wiki.service';
import { ToastrService } from 'ngx-toastr';
import { FormControl } from '@angular/forms';
import { v4 as uuid } from 'uuid';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { ScrollManager } from 'src/app/suite/features/shared/models/scroll/scroll-manager';
import { fetchTeams, selectAllTeams } from '@store/team.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Actions, ofType } from '@ngrx/effects';
import { deleteWikiFile, deleteWikiFileSuccess } from '@store/wiki-file';

const chatId = 'ai-wiki';
@Component({
  selector: 'app-ai-wiki',
  templateUrl: './ai-wiki.component.html',
  styleUrls: ['./ai-wiki.component.scss'],
})
export class AiWikiComponent implements OnInit, OnDestroy {
  @ViewChild('scrollPane', { static: true })
  scrollPane!: ElementRef<HTMLElement>;
  selectedMessage: ChatMessage | null = null;
  // user: ChatUser | null = null;
  chat!: Chat;
  canShow = true;
  iconAssets = environment.assetsIconsBaseUrl;
  imageAssets = environment.assetsImagesBaseUrl;
  mentions: any[] = [];
  teamMembers = new Map<string, TeamMemberProfile>();
  unsubscriber = new Subject<void>();
  isSidebarOpen = false;
  isRightSidebarOpen = false;
  hasWikiAccess?: boolean = false;
  batchFiles: WikiBatchFile[] = [];
  pageSize = 20;
  page$ = new BehaviorSubject<number>(1);
  search$ = new BehaviorSubject<string>('');
  inputControl = new FormControl('');
  activeSidebarTab?: WikiSidebar;
  processing = false;
  resetEditor$ = new Subject<void>();
  selectedDepartments: string[] = [];
  scrollManager = new ScrollManager();
  WikiSidebar = WikiSidebar;
  currentUser: Signal<UserModel | null | undefined>;
  isCurrentUserAdmin: Signal<boolean>;

  constructor(
    private actions$: Actions,
    private chatSocketService: ChatSocketService,
    private dialog: MatDialog,
    private ui: UiStateService,
    private store: Store,
    private toastr: ToastrService,
    private wikiService: WikiService,
    private aiWikiService: AiWikiService
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
    this.isCurrentUserAdmin = this.store.selectSignal(selectIsCurrentUserAdmin);
    this.actions$
      .pipe(takeUntil(this.unsubscriber), ofType(deleteWikiFileSuccess))
      .subscribe(() => {
        this.page$.next(1);
      });
  }

  ngOnInit(): void {
    this.scrollManager
      .onScrollToBottom(this.scrollPane.nativeElement)
      .subscribe((isBottom) => {
        if (isBottom) {
          this.page$.next(this.page$.value + 1);
        }
      });
    this.store
      .select(selectChatSidebarByChatId(`ai-wiki`))
      .subscribe((sidebar) => {
        this.isSidebarOpen = !!sidebar;
        this.activeSidebarTab = sidebar?.tab;
      });

    this.store
      .select(selectHasAccessToWiki)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((hasAccess) => {
        this.hasWikiAccess = hasAccess;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembers = members;
      });

    this.ui.$rightSidebar
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((isOpen) => {
        this.isRightSidebarOpen = isOpen;
      });

    combineLatest([this.page$, this.search$])
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(([page, search]) => {
        this.store.dispatch(
          fetchWikiBatchFiles({
            request: {
              PageNumber: page,
              PageSize: this.pageSize,
              SearchTerm: search,
            },
          })
        );
      });

    // this.store
    //   .select(selectWikiBatchFilesPage)
    //   .pipe(takeUntil(this.unsubscriber))
    //   .subscribe((page) => {
    //     this.page$.next(page);
    //   });

    this.store
      .select(selectWikiBatchFilesSortBy('DESC'))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((files) => {
        this.batchFiles = files;
      });
    this.chatSocketService.activeChatId$.next('ai-wiki');
    this.aiWikiService.departmentAccess$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((selections) => {
        this.selectedDepartments = selections;
      });

    this.store.dispatch(fetchTeams({ page: 1, pageSize: 100 }));
    this.store
      .select(selectAllTeams)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((teams) => {
        const agentLuna = teams.find((d) => d.Name === 'Luna');
        if (agentLuna) {
          if (!this.selectedDepartments.includes(agentLuna.Id)) {
            this.selectedDepartments.push(agentLuna.Id);
            this.aiWikiService.departmentAccess$.next(this.selectedDepartments);
          }
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get batchCount() {
    return this.batchFiles.length;
  }

  get hasFiles() {
    return this.batchCount > 0;
  }

  get name() {
    return 'Wiki AI Training';
  }

  get role() {
    return 'admin';
  }

  cancelReply(message: ChatMessage) {
    this.selectedMessage = null;
  }

  setMessage(message: ChatMessage) {
    this.selectedMessage = message;
  }

  // typingEvent(isTyping: any) {
  //   const payload: ChatPayload = {
  //     event: CHAT_EVENTS.IS_TYPING,
  //     data: {
  //       isTyping: isTyping,
  //       chatId: this.chat?.id,
  //       userId: this.user?.id,
  //       jobProUserId: this.user?.jobProUserId,
  //     },
  //   };
  //   this.chatSocketService.emitEvent(payload);
  // }

  setMentions(mentions: any[]) {
    this.mentions = mentions;
  }

  onSendMessage(message: any) {
    this.sendMessage(message.text, message.file);
  }

  sendMessage(text: string, files: FileDto[]) {}

  onUploadDocument(mode = 0) {
    this.dialog.open(DocumentUploaderComponent, {
      disableClose: false,
      data: { mode },
    });
  }

  toggleSidebar() {
    if (this.isSidebarOpen) {
      this.store.dispatch(removeFromSidebar({ id: chatId }));
      return;
    }

    this.store.dispatch(
      addToSidebar({
        sidebar: {
          chatId,
          mode: ChatSidebarModes.Wiki,
          tab: WikiSidebar.RoleAccess,
        },
      })
    );
  }

  openDepartmentAccess() {
    this.store.dispatch(
      addToSidebar({
        sidebar: {
          chatId,
          mode: ChatSidebarModes.Wiki,
          tab: WikiSidebar.DepartmentAccess,
        },
      })
    );
  }

  publish() {
    if (this.processing) return;
    if (this.selectedDepartments.length === 0) {
      this.toastr.warning(
        'You must grant at least one department access to this content'
      );
      return;
    }

    const text = this.inputControl.value;
    if (!text) return;

    const doc = document.createElement('div');
    doc.innerHTML = text;
    const request: AddWikiTextContentRequest = {
      BatchId: uuid(),
      DepartmentIds: this.selectedDepartments,
      Description: '',
      TextContent: doc.textContent || '',
      WikiFileType: WikiFileType.TrainingMaterial,
    };
    this.processing = true;
    this.resetEditor$.next();
    this.wikiService.addTextContent(request).subscribe({
      next: (response) => {
        this.processing = false;
        console.log(response);
      },
      error: (error) => {
        this.processing = false;
        this.toastr.error(httpErrorMessage(error));
      },
    });
  }

  trackByBatchId(index: number, { BatchId }: { BatchId: string }) {
    return BatchId;
  }
}
