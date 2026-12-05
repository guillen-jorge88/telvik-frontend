import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/workflow/pages/workflow-runner-page/workflow-runner-page').then(
        (m) => m.WorkflowRunnerPage,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
