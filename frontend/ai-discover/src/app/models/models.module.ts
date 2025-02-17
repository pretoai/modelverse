import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ModelListComponent } from './model-list/model-list.component';
import { ModelUploadComponent } from './model-upload/model-upload.component';
import { ModelDetailsComponent } from './model-details/model-details.component';
import { NgZorroAntdModule } from '../ng-zorro.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgZorroAntdModule,
    DashboardComponent,
    ModelListComponent,
    ModelUploadComponent,
    ModelDetailsComponent
  ],
  exports: [
    DashboardComponent,
    ModelListComponent,
    ModelUploadComponent,
    ModelDetailsComponent
  ]
})
export class ModelsModule { }