import { Routes, RouterModule } from '@angular/router';
import { JobchatDashboardComponent } from './pages/jobchat-dashboard/jobchat-dashboard.component';
import { NgModule } from '@angular/core';
import { AiWikiComponent } from './pages/ai-wiki/ai-wiki.component';
import { ChatBotComponent } from './pages/chat-bot/chat-bot.component';
import { PinnedChatMessagesComponent } from './pages/pinned-chat-messages/pinned-chat-messages.component';
import { ChatComponent } from './pages/chat/chat.component';
import { ActivitiesComponent } from './pages/activities/activities.component';
import { ChatEmptyDashboardComponent } from './pages/chat-empty-dashboard/chat-empty-dashboard.component';
import { JobchatComponent } from './jobchat.component';
import { GalleryComponent } from './pages/gallery/gallery.component';
import { ChatAgentComponent } from './pages/chat-agent/chat-agent.component';
import { ChatAgentRoutes } from './pages/chat-agent/chat-agent.routes';
import { EffectsModule } from '@ngrx/effects';

const routes: Routes = [
  {
    path: '',
    component: JobchatComponent,
    children: [
      { path: '', component: ChatEmptyDashboardComponent },
      { path: 'ai-wiki', component: AiWikiComponent },
      { path: 'ai-assistant', component: ChatBotComponent },
      { path: 'activities', component: ActivitiesComponent },
      { path: 'pinned-messages', component: PinnedChatMessagesComponent },
      {
        path: 'agent',
        component: ChatAgentComponent,
        children: ChatAgentRoutes,
      },
      { path: ':id', component: ChatComponent },
      { path: ':id/gallery', component: GalleryComponent },
    ],
  },
  { path: ':id', component: JobchatDashboardComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class JobChatRoutingModule {}
