import { Routes } from '@angular/router';
import { LeaderboardPageComponent } from './components/leaderboard-page/leaderboard-page.component';

export const LEADERBOARD_ROUTES: Routes = [
  {
    path: '',
    component: LeaderboardPageComponent,
    title: 'AI Model Leaderboard'
  }
];
