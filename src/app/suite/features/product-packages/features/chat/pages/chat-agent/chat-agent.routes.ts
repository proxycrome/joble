import { Routes } from '@angular/router';

export const ChatAgentRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/new-chat/new-chat.component').then(
        (m) => m.NewChatComponent
      ),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/agent-chat/agent-chat.component').then(
        (m) => m.AgentChatComponent
      ),
  },
];
