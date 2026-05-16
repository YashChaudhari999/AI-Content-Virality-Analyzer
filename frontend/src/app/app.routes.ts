import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/upload/upload').then(m => m.Upload),
  },
  {
    path: 'analysis',
    loadComponent: () =>
      import('./components/analysis/analysis').then(m => m.Analysis),
  },
  { path: '**', redirectTo: '' },
];
