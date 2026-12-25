import { Routes } from '@angular/router';

/** Cada página se descarga recién cuando se visita (lazy loading). */
export const routes: Routes = [
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: 'reportes', loadComponent: () => import('./pages/reportes/reportes.page').then((m) => m.ReportesPage) },
      { path: 'nuevo', loadComponent: () => import('./pages/formulario/formulario.page').then((m) => m.FormularioPage) },
      { path: 'resumen', loadComponent: () => import('./pages/resumen/resumen.page').then((m) => m.ResumenPage) },
      { path: '', redirectTo: 'reportes', pathMatch: 'full' },
    ],
  },
  { path: 'reporte/:id', loadComponent: () => import('./pages/detalle/detalle.page').then((m) => m.DetallePage) },
  { path: 'editar/:id', loadComponent: () => import('./pages/formulario/formulario.page').then((m) => m.FormularioPage) },
  { path: 'ajustes', loadComponent: () => import('./pages/ajustes/ajustes.page').then((m) => m.AjustesPage) },
  { path: '**', redirectTo: 'tabs/reportes' },
];
