import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

// Components
import { HeroComponent } from './components/hero/hero.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { StatisticCardComponent } from './components/statistic-card/statistic-card.component';
import { ModelCardComponent } from './components/model-card/model-card.component';
import { TrendingModelsComponent } from './components/trending-models/trending-models.component';

// NG-ZORRO
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    
    // Standalone Components
    HeroComponent,
    SearchBarComponent,
    StatisticCardComponent,
    ModelCardComponent,
    TrendingModelsComponent,
    
    // NG-ZORRO
    NzInputModule,
    NzButtonModule,
    NzIconModule,
    NzGridModule,
    NzCardModule,
    NzStatisticModule,
    NzTagModule,
    NzToolTipModule,
    NzSpinModule,
    NzSelectModule,
    NzAutocompleteModule
  ],
  exports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    
    // Components
    HeroComponent,
    SearchBarComponent,
    StatisticCardComponent,
    ModelCardComponent,
    TrendingModelsComponent,
    
    // NG-ZORRO
    NzInputModule,
    NzButtonModule,
    NzIconModule,
    NzGridModule,
    NzCardModule,
    NzStatisticModule,
    NzTagModule,
    NzToolTipModule,
    NzSpinModule,
    NzSelectModule,
    NzAutocompleteModule
  ]
})
export class SharedModule { }
