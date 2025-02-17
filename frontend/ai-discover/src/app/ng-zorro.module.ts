// src/app/shared/ng-zorro-antd.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzTreeModule } from 'ng-zorro-antd/tree';
// NgZorro Modules
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzRateModule } from 'ng-zorro-antd/rate';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzResultModule } from 'ng-zorro-antd/result';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';

export const ZORRO_MODULES = [
  NzButtonModule,
  NzCardModule,
  NzGridModule,
  NzInputModule,
  NzSkeletonModule,
  NzFormModule,
  NzSelectModule,
  NzModalModule,
  NzListModule,
  NzAvatarModule,
  NzTagModule,
  NzRateModule,
  NzIconModule,
  NzResultModule,
  NzMenuModule,
  NzDropDownModule,
  NzSpinModule,
  NzAlertModule,
  NzTabsModule,
  NzUploadModule,
  NzProgressModule,
  NzPopconfirmModule,
  NzToolTipModule,
  NzTableModule,
  NzSwitchModule,
  NzRadioModule,
  NzLayoutModule,
  NzSpaceModule,
  NzDividerModule,
  NzCheckboxModule,
  NzTreeModule,
  NzEmptyModule,
  NzTabsModule,
  NzPaginationModule
];

@NgModule({
  imports: [
    CommonModule,
    ...ZORRO_MODULES
  ],
  exports: [
    ...ZORRO_MODULES
  ]
})
export class NgZorroAntdModule { }