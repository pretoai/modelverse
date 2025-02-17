import { Routes } from '@angular/router';
import { PlaygroundComponent } from './components/landing-component/playground.component';

export const PLAYGROUND_ROUTES: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: PlaygroundComponent,
        title: 'Model Playground'
      },
      {
        path: ':modelId',
        component: PlaygroundComponent,
        title: 'Model Playground'
      }
    ]
  }
];

// For standalone components, use this loader
export default PLAYGROUND_ROUTES;
