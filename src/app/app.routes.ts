import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth';

export const routes: Routes = [
  { path: '', redirectTo: 'catalog', pathMatch: 'full' },
  {
    path: 'catalog',
    loadComponent: () => import('./pages/catalog/component').then(m => m.CatalogComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/component').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/component').then(m => m.RegisterComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/admin/component').then(m => m.AdminComponent),
  },
  {
    path: 'admin/users',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/user/component').then(m => m.UsersComponent),
  },
  { path: '**', redirectTo: 'catalog' },
];