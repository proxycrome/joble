import { Routes } from '@angular/router';

export const AiAgentRoutes: Routes = [
  { path: '', redirectTo: 'britney', pathMatch: 'full' },
  {
    path: 'britney',
    title: 'Britney - Joble',
    loadComponent: () =>
      import('./pages/ai-agent-britney/ai-agent-britney.component').then(
        (m) => m.AiAgentBritneyComponent
      ),
  },
  {
    path: 'britney/call/:id',
    title: 'Britney Call - Joble',
    loadComponent: () =>
      import(
        './pages/ai-agent-britney-call-details/ai-agent-britney-call-details.component'
      ).then((m) => m.AiAgentBritneyCallDetailsComponent),
  },
];
