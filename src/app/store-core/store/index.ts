import { TodoState, todoReducer } from './todo.store/todo.reducer';
import { routerReducer, RouterReducerState } from '@ngrx/router-store';
import { ActionReducer, ActionReducerMap, MetaReducer } from '@ngrx/store';
import { RouterStateUrl } from './router.store/router.reducer';
import { authReducer, CurrentUserState, logoutUser } from './auth.store';
import { projectReducer, ProjectState } from './project.store';
import { sprintReducer, SprintState } from './sprint.store';
import { TodoStatusState, todoStatusReducer } from './todo-status.store';
import { TimeSheetState, timesheetReducer } from './timesheet.store';
import { TeamState, teamReducer } from './team.store';
import {
  TeamMemberWithSkillsState,
  teamMemberWithSkillsReducer,
} from './team-member-skills.store';
import { TeamMemberState, teamMemberReducer } from './team-member.store';
import {
  ProjectReportState,
  projectReportReducer,
} from './project-report.store';
import { SprintReportState, sprintReportReducer } from './sprint-report.store';
import { TriggerState, triggerReducer } from './trigger.store';
import { ActivityLogState, activityLogReducer } from './activity-log.store';
import {
  NotificationState,
  notificationReducer,
} from './notification/notification.reducer';
import { ScheduleState, scheduleReducer } from './schedule.store';
import { ChatState, chatReducer } from '@store/chat/chat.reducer';
import {
  ScheduledMessageState,
  scheduledMessageReducer,
} from './schedule-message.store';
import { AiState, aiReducer } from './ai-avatar.store';
import { ChatActivityState, chatActivityReducer } from './chat-activity.store';
import {
  UserConnectionState,
  userConnectionReducer,
} from './user-connection.store';
import { jobidReducer, JobIdState } from './jobid.store';
import { ChatBotMessageState } from './chat-bot-message.store/chat-bot-message.state';
import { chatBotMessageReducer } from './chat-bot-message.store/chat-bot-message.reducer';
import { AiSchedulerMessageState } from './ai-scheduler.store/ai-scheduler-message.state';
import { aiSchedulerMessageReducer } from './ai-scheduler.store/ai-scheduler-message.reducer';

import {
  CHAT_USER_STATE_KEY,
  ChatUserState,
} from './chat-user.store/chat-user.state';
import { chatUserReducer } from './chat-user.store/chat-user.reducer';
import {
  DraftMessageState,
  DRAFT_MESSAGE_STATE_KEY,
  chatDraftReducer as draftChatReducer,
} from './draft-message.store';

import {
  UNSENT_MESSAGE_STATE_KEY,
  unsentMessageReducer,
  UnsentMessageState,
} from './unsent-message.store';
import {
  CHAT_MESSAGE_STATE_KEY,
  ChatMessageState,
} from './chat-message/chat-message.state';
import { chatMessageReducer } from './chat-message/chat-message.reducer';
import {
  CHAT_SIDEBAR_STATE_KEY,
  ChatSidebarState,
} from './chat-sidebar.store/chat-sidebar.state';
import { chatSidebarReducer } from './chat-sidebar.store/chat-sidebar.reducer';
import {
  CHAT_FILE_STATE_KEY,
  chatFileReducer,
  ChatFileState,
} from './chat-file.store';
import {
  CHAT_SCROLL_STATE_KEY,
  chatScrollReducer,
  ChatScrollState,
} from './chat-scroll.store';
import { MEETING_STATE_KEY, MeetingState } from './meeting.store/meeting.state';
import { meetingReducer } from './meeting.store/meeting.reducer';
import {
  TEAM_MEMBER_CALENDAR_SUBSCRIPTION_STATE_KEY,
  TeamMemberCalendarSubscriptionState,
} from './team-member-calendar-subscription.store/team-member-calendar-subscription.state';
import { teamMemberCalendarSubscriptionReducer } from './team-member-calendar-subscription.store/team-member-calendar-subscription.reducer';
import {
  WIKI_TEAM_MEMBER_STATE_KEY,
  WikiTeamMemberState,
} from './wiki-team-member/wiki-team-member.state';
import { wikiTeamMemberReducer } from './wiki-team-member/wiki-team-member.reducer';
import {
  WIKI_BATCH_FILE_STATE_KEY,
  wikiBatchFileReducer,
  WikiBatchFileState,
} from './wiki-batch-file';
import {
  WIKI_FILE_STATE_KEY,
  wikiFileReducer,
  WikiFileState,
} from './wiki-file';
import {
  CONTACT_STATE_KEY,
  contactReducer,
  ContactState,
} from './contact.store';

import {
  CAMPAIGN_STATE_KEY,
  CampaignState,
  campaignReducer,
} from './campaign.store';
import {
  USER_CONTACT_STATE_KEY,
  userContactReducer,
  UserContactState,
} from './user-contact.store';
import {
  CONTACT_GROUP_STATE_KEY,
  contactGroupReducer,
  ContactGroupState,
} from './contact-group.store';
import {
  CHAT_AGENT_CONVERSATION_STATE_KEY,
  chatAgentConversationReducer,
  ChatAgentConversationState,
} from './ai-chat-agent.store';
import {
  CHAT_AGENT_MESSAGE_STATE_KEY,
  ChatAgentMessageState,
} from './ai-chat-agent-message.store/ai-chat-agent-message.state';
import { chatAgentMessageReducer } from './ai-chat-agent-message.store/ai-chat-agent-message.reducer';
import { CALL_STATE_KEY, callReducer, CallState } from './call.store';
import {
  AI_PHONE_ACTIVITY_STATE,
  aiPhoneActivityReducer,
  AiPhoneActivityState,
} from './ai-phone-activity.store';

export interface AppState {
  router: RouterReducerState<RouterStateUrl>;
  currentUser: CurrentUserState;
  jobIdUser: JobIdState;
  project: ProjectState;
  sprint: SprintState;
  todo: TodoState;
  todoStatus: TodoStatusState;
  timesheet: TimeSheetState;
  team: TeamState;
  teamMember: TeamMemberState;
  teamMemberWithSkills: TeamMemberWithSkillsState;
  projectReport: ProjectReportState;
  sprintReport: SprintReportState;
  trigger: TriggerState;
  activityLog: ActivityLogState;
  notification: NotificationState;
  schedule: ScheduleState;
  chat: ChatState;
  scheduledMessage: ScheduledMessageState;
  avatar: AiState;
  chatActivity: ChatActivityState;
  userConnection: UserConnectionState;
  chatBotMessages: ChatBotMessageState;
  aiSchedulerMessages: AiSchedulerMessageState;
  [CHAT_USER_STATE_KEY]: ChatUserState;
  [DRAFT_MESSAGE_STATE_KEY]: DraftMessageState;
  [UNSENT_MESSAGE_STATE_KEY]: UnsentMessageState;
  [CHAT_MESSAGE_STATE_KEY]: ChatMessageState;
  [CHAT_SIDEBAR_STATE_KEY]: ChatSidebarState;
  [CHAT_FILE_STATE_KEY]: ChatFileState;
  [CHAT_SCROLL_STATE_KEY]: ChatScrollState;
  [MEETING_STATE_KEY]: MeetingState;
  [TEAM_MEMBER_CALENDAR_SUBSCRIPTION_STATE_KEY]: TeamMemberCalendarSubscriptionState;
  [WIKI_TEAM_MEMBER_STATE_KEY]: WikiTeamMemberState;
  [WIKI_BATCH_FILE_STATE_KEY]: WikiBatchFileState;
  [WIKI_FILE_STATE_KEY]: WikiFileState;
  [CONTACT_STATE_KEY]: ContactState;
  [CAMPAIGN_STATE_KEY]: CampaignState;
  [USER_CONTACT_STATE_KEY]: UserContactState;
  [CONTACT_GROUP_STATE_KEY]: ContactGroupState;
  [CHAT_AGENT_CONVERSATION_STATE_KEY]: ChatAgentConversationState;
  [CHAT_AGENT_MESSAGE_STATE_KEY]: ChatAgentMessageState;
  [CALL_STATE_KEY]: CallState;
  [AI_PHONE_ACTIVITY_STATE]: AiPhoneActivityState;
}

export const reducers: ActionReducerMap<AppState, any> = {
  router: routerReducer,
  currentUser: authReducer,
  jobIdUser: jobidReducer,
  project: projectReducer,
  sprint: sprintReducer,
  todo: todoReducer,
  todoStatus: todoStatusReducer,
  timesheet: timesheetReducer,
  team: teamReducer,
  teamMember: teamMemberReducer,
  teamMemberWithSkills: teamMemberWithSkillsReducer,
  projectReport: projectReportReducer,
  sprintReport: sprintReportReducer,
  trigger: triggerReducer,
  activityLog: activityLogReducer,
  notification: notificationReducer,
  schedule: scheduleReducer,
  chat: chatReducer,
  scheduledMessage: scheduledMessageReducer,
  avatar: aiReducer,
  chatActivity: chatActivityReducer,
  userConnection: userConnectionReducer,
  chatBotMessages: chatBotMessageReducer,
  aiSchedulerMessages: aiSchedulerMessageReducer,
  [CHAT_USER_STATE_KEY]: chatUserReducer,
  [DRAFT_MESSAGE_STATE_KEY]: draftChatReducer,
  [UNSENT_MESSAGE_STATE_KEY]: unsentMessageReducer,
  [CHAT_MESSAGE_STATE_KEY]: chatMessageReducer,
  [CHAT_SIDEBAR_STATE_KEY]: chatSidebarReducer,
  [CHAT_FILE_STATE_KEY]: chatFileReducer,
  [CHAT_SCROLL_STATE_KEY]: chatScrollReducer,
  [MEETING_STATE_KEY]: meetingReducer,
  [TEAM_MEMBER_CALENDAR_SUBSCRIPTION_STATE_KEY]:
    teamMemberCalendarSubscriptionReducer,
  [WIKI_TEAM_MEMBER_STATE_KEY]: wikiTeamMemberReducer,
  [WIKI_BATCH_FILE_STATE_KEY]: wikiBatchFileReducer,
  [WIKI_FILE_STATE_KEY]: wikiFileReducer,
  [CONTACT_STATE_KEY]: contactReducer,
  [CAMPAIGN_STATE_KEY]: campaignReducer,
  [USER_CONTACT_STATE_KEY]: userContactReducer,
  [CONTACT_GROUP_STATE_KEY]: contactGroupReducer,
  [CHAT_AGENT_CONVERSATION_STATE_KEY]: chatAgentConversationReducer,
  [CHAT_AGENT_MESSAGE_STATE_KEY]: chatAgentMessageReducer,
  [CALL_STATE_KEY]: callReducer,
  [AI_PHONE_ACTIVITY_STATE]: aiPhoneActivityReducer,
};

export function clearStateMetaReducer<AppState extends {}>(
  reducer: ActionReducer<AppState>
): ActionReducer<AppState> {
  return function (state, action) {
    if (action.type === logoutUser.type) {
      state = undefined;
    }
    return reducer(state, action);
  };
}

export const metaReducers: Array<MetaReducer<AppState>> = [
  clearStateMetaReducer,
];
