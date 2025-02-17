// src/app/profile/profile.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// Ant Design Modules
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzGridModule } from 'ng-zorro-antd/grid';

// Components
import { ProfileComponent } from './components/profile/profile.component';
import { MyModelsComponent } from './components/my-models/my-models.component';
import { BadgesComponent } from './components/badges/badges.component';
import { SettingsComponent } from './components/settings/settings.component';
import { ProfilePageComponent } from './components/profile-page/profile-page.component';

// Services
import { ProfileService } from './services/profile.service';
import { Store } from '@ngrx/store';
import { SharedModule } from '../shared/shared.module';
import { ModelService } from './services/model.service';

@NgModule({
  imports: [
    // Angular Modules
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,

    // Shared Module
    SharedModule,

    // Ant Design Modules
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzMessageModule,
    NzUploadModule,
    NzTabsModule,
    NzCardModule,
    NzAvatarModule,
    NzBadgeModule,
    NzStatisticModule,
    NzSpinModule,
    NzEmptyModule,
    NzIconModule,
    NzTableModule,
    NzTagModule,
    NzToolTipModule,
    NzGridModule,
    ProfileComponent,
    MyModelsComponent,
    BadgesComponent,
    SettingsComponent,
    ProfilePageComponent
  ],
  providers: [
    ProfileService,
    ModelService,
    Store
  ],
  exports: [
    // Components
    ProfileComponent,
    MyModelsComponent,
    BadgesComponent,
    SettingsComponent,
    ProfilePageComponent
  ]
})
export class ProfileModule { }