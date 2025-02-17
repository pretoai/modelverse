import { Routes } from '@angular/router';

export const DISCUSSION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/discussion-list/discussion-list.component').then(
        m => m.DiscussionListComponent
      )
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./components/discussion-form/discussion-form.component').then(
        m => m.DiscussionFormComponent
      )
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./components/discussion-detail/discussion-detail.component').then(
        m => m.DiscussionDetailComponent
      )
  }
];
