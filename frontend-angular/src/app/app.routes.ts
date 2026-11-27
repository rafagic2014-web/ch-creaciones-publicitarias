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
        path: 'pago',
        canActivate: [authGuard],
        loadComponent: () => import('./features/pago/pago').then((m) => m.Pago),
      },
      {
        path: 'resumen',
        canActivate: [authGuard],
        loadComponent: () => import('./features/resumen/resumen').then((m) => m.Resumen),
      },
      {
        path: 'admin',
        canActivate: [authGuard, adminGuard],
        loadComponent: () => import('./features/admin/admin').then((m) => m.Admin),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];