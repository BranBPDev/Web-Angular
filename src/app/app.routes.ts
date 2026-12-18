import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './guards/auth.guard';
import { MainLayout } from './layouts/main-layout/main-layout';

/**
 * Todas las rutas de la web en un único sitio. La URL refleja la jerarquía.
 *   /                         inicio de la plataforma (público)
 *   /profile?u=<usuario>      perfil de un usuario: la misma página para todos, adaptada a cada uno
 *   /profile/projects?u=<usuario>   sus proyectos   (y /education, /experience, /languages, /documents)
 *   /account                  cuenta del usuario (con sesión)
 *   /admin                    administración     (administradores)
 *   /login  /register  /verify    acceso (sin cabecera ni pie)
 *
 * Las páginas cuelgan de MainLayout, que aporta cabecera, migas de pan y pie una sola vez.
 * Las migas de pan se generan solas a partir de `data.breadcrumb` de cada ruta: una ruta sin ese dato no aparece.
 */
export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    data: { breadcrumb: 'Inicio' },
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'branbp.com',
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
      },
      {
        path: 'profile',
        data: { breadcrumb: (route: ActivatedRouteSnapshot) => String(route.queryParams['u'] ?? ''), keepQuery: true },
        loadComponent: () => import('./pages/profile/profile-shell/profile-shell').then((m) => m.ProfileShell),
        children: [
          {
            path: '',
            pathMatch: 'full',
            title: 'Perfil · branbp.com',
            loadComponent: () => import('./pages/profile/profile-overview/profile-overview').then((m) => m.ProfileOverview),
          },
          {
            path: 'projects',
            title: 'Proyectos · branbp.com',
            data: { breadcrumb: 'Proyectos' },
            loadComponent: () => import('./pages/profile/profile-projects/profile-projects').then((m) => m.ProfileProjectsPage),
          },
          {
            path: 'experience',
            title: 'Experiencia · branbp.com',
            data: { breadcrumb: 'Experiencia' },
            loadComponent: () => import('./pages/profile/profile-experience/profile-experience').then((m) => m.ProfileExperiencePage),
          },
          {
            path: 'education',
            title: 'Formación · branbp.com',
            data: { breadcrumb: 'Formación' },
            loadComponent: () => import('./pages/profile/profile-education/profile-education').then((m) => m.ProfileEducationPage),
          },
          {
            path: 'languages',
            title: 'Idiomas · branbp.com',
            data: { breadcrumb: 'Idiomas' },
            loadComponent: () => import('./pages/profile/profile-languages/profile-languages').then((m) => m.ProfileLanguagesPage),
          },
          {
            path: 'documents',
            title: 'Documentos · branbp.com',
            data: { breadcrumb: 'Documentos' },
            loadComponent: () => import('./pages/profile/profile-documents/profile-documents').then((m) => m.ProfileDocumentsPage),
          },
        ],
      },
      {
        path: 'account',
        title: 'Mi cuenta · branbp.com',
        data: { breadcrumb: 'Mi cuenta' },
        canActivate: [authGuard],
        loadComponent: () => import('./pages/account/account').then((m) => m.Account),
      },
      {
        path: 'admin',
        title: 'Administración · branbp.com',
        data: { breadcrumb: 'Administración' },
        canActivate: [authGuard, adminGuard],
        loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
      },
    ],
  },
  {
    path: 'login',
    title: 'Iniciar sesión · branbp.com',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Crear cuenta · branbp.com',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/register/register').then((m) => m.Register),
  },
  {
    path: 'verify',
    title: 'Verificar correo · branbp.com',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/verify/verify').then((m) => m.Verify),
  },
  // Direcciones antiguas (/u/usuario) hacia la nueva forma (/profile?u=usuario)
  {
    path: 'u/:slug',
    pathMatch: 'full',
    redirectTo: (route) => inject(Router).createUrlTree(['/profile'], { queryParams: { u: route.params['slug'] } }),
  },
  {
    path: 'u/:slug/:section',
    pathMatch: 'full',
    redirectTo: (route) => inject(Router).createUrlTree(['/profile', route.params['section']], { queryParams: { u: route.params['slug'] } }),
  },
  { path: '**', redirectTo: '' },
];
