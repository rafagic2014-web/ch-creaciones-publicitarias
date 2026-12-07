import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    path: '',
    loadComponent: () => import('./shared/layout/layout').then((m) => m.Layout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/catalogo/catalogo').then((m) => m.Catalogo),
      },
      {
        path: 'carrito',
        canActivate: [authGuard],
        loadComponent: () => import('./features/carrito/carrito').then((m) => m.Carrito),
      },
      {
        path: 'mis-solicitudes',
        canActivate: [authGuard],
        loadComponent: () => import('./features/solicitudes/solicitudes').then((m) => m.Solicitudes),
      },
      {
        path: 'admin',
        canActivate: [authGuard, adminGuard],
        loadComponent: () => import('./features/admin/admin').then((m) => m.Admin),
      },
      {
        path: 'admin/solicitudes',
        canActivate: [authGuard, adminGuard],
        loadComponent: () =>
          import('./features/admin-solicitudes/admin-solicitudes').then((m) => m.AdminSolicitudes),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];