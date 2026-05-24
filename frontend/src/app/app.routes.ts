import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent)
      },
      {
        path: 'organizations',
        loadComponent: () => import('./pages/organizations/organization-list').then(m => m.OrganizationListComponent)
      },
      {
        path: 'organizations/new',
        loadComponent: () => import('./pages/organizations/organization-form').then(m => m.OrganizationFormComponent),
        data: { role: 'MANAGER' }
      },
      {
        path: 'organizations/edit/:id',
        loadComponent: () => import('./pages/organizations/organization-form').then(m => m.OrganizationFormComponent),
        data: { role: 'MANAGER' }
      },
      {
        path: 'collaborators',
        loadComponent: () => import('./pages/collaborators/collaborator-list').then(m => m.CollaboratorListComponent)
      },
      {
        path: 'collaborators/new',
        loadComponent: () => import('./pages/collaborators/collaborator-form').then(m => m.CollaboratorFormComponent),
        data: { role: 'MANAGER' }
      },
      {
        path: 'collaborators/edit/:id',
        loadComponent: () => import('./pages/collaborators/collaborator-form').then(m => m.CollaboratorFormComponent),
        data: { role: 'MANAGER' }
      },
      {
        path: 'devices',
        loadComponent: () => import('./pages/devices/device-list').then(m => m.DeviceListComponent)
      },
      {
        path: 'devices/new',
        loadComponent: () => import('./pages/devices/device-form').then(m => m.DeviceFormComponent),
        data: { role: 'MANAGER' }
      },
      {
        path: 'devices/edit/:id',
        loadComponent: () => import('./pages/devices/device-form').then(m => m.DeviceFormComponent),
        data: { role: 'MANAGER' }
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
