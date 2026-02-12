import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => 
      import('./features/crypto-dashboard/containers/dashboard-container/dashboard-container.component')
        .then(m => m.DashboardContainerComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];