import { Routes } from '@angular/router';
import { Voyages } from './features/voyages/voyages';

export const routes: Routes = [
  { path: '', component: Voyages },
  { path: '**', redirectTo: '' },
];
