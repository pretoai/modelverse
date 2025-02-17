import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlaygroundComponent } from './components/landing-component/playground.component';
import { ModelSelectorComponent } from './components/model-selector/model-selector.component';

@NgModule({
  imports: [CommonModule, PlaygroundComponent, ModelSelectorComponent],
  exports: [PlaygroundComponent, ModelSelectorComponent],
})
export class PlaygroundModule {}
