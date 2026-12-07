import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormElementsModule } from '../../../form-elements/form-elements.module';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { SearchboxComponent } from '../../../form-elements/searchbox/searchbox.component';
import { Store } from '@ngrx/store';
import { combineLatest, Subject, take, takeUntil } from 'rxjs';
import { selectCircleChatsByName } from '@store/chat/chat.selector';
import { selectAllTeamMembersByName } from '@store/team-member.store';
import {
  Chat,
  ChatSearchModes,
  ChatSearchResult,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { SharedDirectiveModule } from '../../../../directives/shared-directive.module';
import { NgFor, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { AvatarModule } from '../../../avatar/avatar.module';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from '../../../../constants/chat';
import { ChatService } from '../../../../services/chat.service';

@Component({
  selector: 'app-chat-searchbar',
  templateUrl: './chat-searchbar.component.html',
  styleUrls: ['./chat-searchbar.component.scss'],
  standalone: true,
  imports: [
    AvatarModule,
    FormElementsModule,
    MatMenuModule,
    SharedDirectiveModule,
    NgFor,
    NgSwitch,
    NgSwitchCase,
    NgIf,
  ],
  encapsulation: ViewEncapsulation.None,
})
export class ChatSearchbarComponent implements OnInit, OnDestroy {
  @ViewChild(MatMenuTrigger) trigger!: MatMenuTrigger;
  @ViewChild('searchBox', { static: false })
  searchBox?: SearchboxComponent;

  public results: ChatSearchResult[] = [];
  public search$ = new Subject<string>();
  public ChatSearchModes = ChatSearchModes;
  private unsubscriber = new Subject<void>();

  constructor(
    private readonly chatService: ChatService,
    private readonly router: Router,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.search$.pipe(takeUntil(this.unsubscriber)).subscribe((term) => {
      if (term === '') {
        this.trigger.closeMenu();
        this.focus();
        return;
      }
      combineLatest([
        this.store.select(selectCircleChatsByName(term)),
        this.store.select(selectAllTeamMembersByName(term)),
      ])
        .pipe(take(1))
        .subscribe(([chats, members]) => {
          this.results = chats.map((chat) => ({
            mode: ChatSearchModes.Chat,
            [ChatSearchModes.Chat]: chat,
          }));
          this.results.push(
            ...members.map((member) => ({
              mode: ChatSearchModes.People,
              [ChatSearchModes.People]: member,
            }))
          );

          this.results.sort((a, b) => {
            const nameA =
              (a.mode === ChatSearchModes.Chat
                ? a[ChatSearchModes.Chat]?.name
                : a[ChatSearchModes.People]?.FirstName) ?? '';

            const nameB =
              (b.mode === ChatSearchModes.Chat
                ? b[ChatSearchModes.Chat]?.name
                : b[ChatSearchModes.People]?.FirstName) ?? '';

            if (nameA < nameB) return -1;
            else if (nameA > nameB) return 1;
            return 0;
          });

          if (this.results.length > 0) {
            this.trigger.openMenu();
          } else {
            this.trigger.closeMenu();
            this.focus();
          }
        });
    });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete;
  }

  get input() {
    const input: ElementRef<HTMLInputElement> | undefined =
      this.searchBox?.input;
    return input?.nativeElement;
  }

  select(result: ChatSearchResult) {
    switch (result.mode) {
      case ChatSearchModes.Chat:
        const chat = result[ChatSearchModes.Chat]!;
        this.router
          .navigateByUrl(`${CHAT_BASE_URL}`, { skipLocationChange: true })
          .then(() => {
            this.router.navigate([`${CHAT_BASE_URL}/${chat.id}`]);
          });
        break;
      default:
        const member = result[ChatSearchModes.People]!;
        this.chatService.startChat(member.Id);
        break;
    }
    if (this.input) this.input.value = '';
    this.trigger.closeMenu();
  }

  search(term: string) {
    this.search$.next(term);
  }

  menuOpened() {
    this.focus();
  }

  focus() {
    setTimeout(() => {
      if (!this.input) return;
      this.input.focus();
    }, 0);
  }

  closeMenu() {
    this.trigger.closeMenu();
  }
}
