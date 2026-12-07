import { ScrollingModule } from '@angular/cdk/scrolling';
import { ScrollingModule as ExperimentalScrollingModule } from '@angular/cdk-experimental/scrolling';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NgModule,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { SharedModule } from '../../../shared/shared.module';
import { PpComponentsModule } from '../pp-components/pp-components.module';
import { ChannelToolsComponent } from './components/channel-tools/channel-tools.component';
import { InitialsPipe } from './components/initial-pipe.pipe.ts.pipe';
import { InvitePeopleComponent } from './components/invite-people/invite-people.component';
import { InviteToChannelComponent } from './components/invite-to-channel/invite-to-channel.component';
import { JobChatRoutingModule } from './jobchat-routing.routing';
import { ChatComponent } from './pages/chat/chat.component';
import { JobchatDashboardComponent } from './pages/jobchat-dashboard/jobchat-dashboard.component';
import { ShareFileComponent } from './components/share-file/share-file.component';
import { PinnedMessagesComponent } from './components/pinned-messages/pinned-messages.component';
import { GroupMessageComponent } from './components/group-message/group-message.component';
import { HyperlinkControlComponent } from './components/hyperlink-control/hyperlink-control.component';
import { ChannelDetailComponent } from './components/Channel-detail/Channel-detail.component';
import { ChannelMembersComponent } from './components/channel-members/channel-members.component';
import { ChannelSettingsComponent } from './components/channel-settings/channel-settings.component';
import { ChatBotComponent } from './pages/chat-bot/chat-bot.component';
import { BotMenuComponent } from './components/bot-menu/bot-menu.component';
import { BotGroupMessageComponent } from './components/bot-group-message/bot-group-message.component';
import { FileModule } from '../../../shared/components/file/file.module';
import { ActivitiesComponent } from './pages/activities/activities.component';
import { ActivityFeedComponent } from './components/activity-feed/activity-feed.component';
import { MentionActivityComponent } from './components/mention-activity/mention-activity.component';
import { ReactionActivityComponent } from './components/reaction-activity/reaction-activity.component';
import { NoticeActivityComponent } from './components/notice-activity/notice-activity.component';
import { SharedChatModule } from '../../../shared/components/chat/shared-chat.module';
import { EffectsModule } from '@ngrx/effects';
import { ChatActivityEffects } from '@effects/chat-activity.effect';
import { PinnedChatMessagesComponent } from './pages/pinned-chat-messages/pinned-chat-messages.component';
import { PinnedMessageComponent } from './components/pinned-message/pinned-message.component';
import { ChatUserProfileComponent } from './components/chat-user-profile/chat-user-profile.component';
import { CreateMeetingModule } from '../jobble-calendar/modals/create-meeting/create-meeting.module';
import { TodoEffects } from '@effects/todo.effects';
import { CustomElementModule } from '../../../shared/elements/custom-element.module';
import { TypingUserComponent } from '../../../shared/components/chat/components/typing-user/typing-user.component';
import { SliderModule } from '../../../shared/components/slider/slider.module';
import { EmojiPickerComponent } from '../../../shared/components/emoji-picker/emoji-picker.component';
import { SharedPipeModule } from '../../../shared/pipes/shared-pipe.module';
import { CallLogComponent } from '../../../shared/components/call/call-log/call-log.component';
import { AiWikiComponent } from './pages/ai-wiki/ai-wiki.component';
import { AccessMenuComponent } from './pages/ai-wiki/components/access-menu/access-menu.component';
import { RolesAccessComponent } from './pages/ai-wiki/components/roles-access/roles-access.component';
import { NavTabModule } from './pages/ai-wiki/components/nav-tab/nav-tab.module';
import { ChatEmptyDashboardComponent } from './pages/chat-empty-dashboard/chat-empty-dashboard.component';
import { JobchatComponent } from './jobchat.component';
import { ChatMainLayoutComponent } from './components/layouts/chat-main-layout/chat-main-layout.component';
import { TeamMemberEffects } from '@effects/team-member.effects';
import { ChatMenubarComponent } from './components/chat-menubar/chat-menubar.component';
import { ChatMenuMoreComponent } from './components/chat-menu-more/chat-menu-more.component';
import { ChatMessageDeletedComponent } from '../../../shared/components/chat/components/chat-message-deleted/chat-message-deleted.component';
import { GalleryComponent } from './pages/gallery/gallery.component';
import { ScrollDirective } from '../../../shared/directives/scroll.directive';
import { GroupByDatePipe } from '../../../shared/pipes/group-by-date.pipe';
import { DateDividerComponent } from '../../../shared/components/chat/components/date-divider/date-divider.component';
import { UiScrollModule } from 'ngx-ui-scroll';
import { ChatFileEffects } from '@effects/chat-file.effect';
import { ChatMessageComponent } from '../../../shared/components/chat/components/chat-message/chat-message.component';
import { ChatMessagesComponent } from '../../../shared/components/chat/components/chat-messages/chat-messages.component';
import { GallerySliderComponent } from '../../../shared/components/chat/components/gallery-slider/gallery-slider.component';
import { WikiTeamMemberEffects } from '@effects/wiki-team-member.effects';
import { TeamEffects } from '@effects/team.effects';
import { SharedDirectiveModule } from '../../../shared/directives/shared-directive.module';
import { DocumentTypeMenuComponent } from './pages/ai-wiki/components/documentype-menu/document-type-menu.component';
import { WikiFileEffects } from '@effects/wiki-file.effect';
import { AiWikiModule } from './pages/ai-wiki/ai-wiki.module';

@NgModule({
  imports: [
    CommonModule,
    NgMaterialModule,
    JobChatRoutingModule,
    ScrollingModule,
    SharedModule,
    HttpClientModule,
    FormsModule,
    PpComponentsModule,
    FileModule,
    SharedChatModule,
    EffectsModule.forFeature([
      ChatActivityEffects,
      ChatFileEffects,
      TeamEffects,
      TeamMemberEffects,
      TodoEffects,
      WikiFileEffects,
      WikiTeamMemberEffects,
    ]),
    CreateMeetingModule,
    CustomElementModule,
    TypingUserComponent,
    SliderModule,
    EmojiPickerComponent,
    SharedPipeModule,
    CallLogComponent,
    NavTabModule,
    ChatMainLayoutComponent,
    InvitePeopleComponent,
    ChatMessageDeletedComponent,
    ScrollDirective,
    GroupByDatePipe,
    DateDividerComponent,
    ScrollingModule,
    ExperimentalScrollingModule,
    UiScrollModule,
    ChatMessageComponent,
    ChatMessagesComponent,
    GallerySliderComponent,
    AccessMenuComponent,
    RolesAccessComponent,
    SharedDirectiveModule,
    DocumentTypeMenuComponent,
    AiWikiModule,
  ],
  declarations: [
    JobchatDashboardComponent,
    ChatComponent,
    HyperlinkControlComponent,
    GroupMessageComponent,
    InviteToChannelComponent,
    ShareFileComponent,
    ChannelToolsComponent,
    ChannelDetailComponent,
    ChannelMembersComponent,
    ChannelSettingsComponent,
    PinnedMessagesComponent,
    InitialsPipe,
    ChatBotComponent,
    BotMenuComponent,
    BotGroupMessageComponent,
    ActivitiesComponent,
    ActivityFeedComponent,
    MentionActivityComponent,
    ReactionActivityComponent,
    NoticeActivityComponent,
    PinnedChatMessagesComponent,
    PinnedMessageComponent,
    ChatUserProfileComponent,
    AiWikiComponent,
    ChatEmptyDashboardComponent,
    JobchatComponent,
    ChatMenubarComponent,
    ChatMenuMoreComponent,
    GalleryComponent,
  ],
  providers: [DatePipe],
  schemas: [NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA],
})
export class JobchatModule {}
