import { Routes } from '@angular/router';
import { Home } from './home';
export const routes: Routes = [
  { path: '', component: Home, title: 'Health Portal' },
  {
    path: 'appointments',
    loadComponent: () => import('./care').then((m) => m.Appointments),
    title: 'Appointments | Health Portal',
  },
  {
    path: 'prescriptions',
    loadComponent: () => import('./care').then((m) => m.Prescriptions),
    title: 'Prescriptions | Health Portal',
  },
  {
    path: 'gp',
    loadComponent: () => import('./care').then((m) => m.GP),
    title: 'Your GP | Health Portal',
  },
  {
    path: 'inbox',
    loadComponent: () => import('./inbox').then((m) => m.Inbox),
    title: 'Protected inbox | Health Portal',
  },
  { path: '**', redirectTo: '' },
];
