import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { NzMessageService } from 'ng-zorro-antd/message';
import { RouterModule } from '@angular/router';
import { ModelService } from '../../services/model.service';

@Component({
  selector: 'app-my-models',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzTableModule,
    NzButtonModule,
    NzIconModule,
    NzTagModule,
    NzSpinModule,
    NzMessageModule
  ],
  template: `
    <div class="my-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-semibold">My Models</h2>
        <button nz-button nzType="primary" routerLink="/models/new">
          <i nz-icon nzType="plus"></i>Add New Model
        </button>
      </div>

      <nz-table
        #basicTable
        [nzData]="models"
        [nzLoading]="isLoading"
        [nzPageSize]="10"
      >
        <thead>
          <tr>
            <th>Model Name</th>
            <th>Type</th>
            <th>Framework</th>
            <th>Status</th>
            <th>Visibility</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let model of basicTable.data">
            <td>
              <a [routerLink]="['/models', model.id]" class="text-blue-600 hover:underline">
                {{ model.name }}
              </a>
            </td>
            <td>
              <nz-tag>{{ model.model_type }}</nz-tag>
            </td>
            <td>
              <nz-tag>{{ model.framework }}</nz-tag>
            </td>
            <td>
              <nz-tag [nzColor]="getStatusColor(model.status)">
                {{ model.status }}
              </nz-tag>
            </td>
            <td>
              <nz-tag 
                [nzColor]="model.is_public ? 'green' : 'orange'"
                (click)="toggleVisibility(model)"
                class="cursor-pointer"
              >
                {{ model.is_public ? 'Public' : 'Private' }}
              </nz-tag>
            </td>
            <td>
              <button 
                nz-button 
                nzType="link"
                [routerLink]="['/models', model.id, 'edit']"
              >
                <i nz-icon nzType="edit"></i>
              </button>
              <button 
                nz-button 
                nzType="link" 
                nzDanger
                (click)="deleteModel(model.id)"
              >
                <i nz-icon nzType="delete"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </nz-table>
    </div>
  `
})
export class MyModelsComponent implements OnInit {
  models: any[] = [];
  isLoading = true;

  constructor(
    private modelService: ModelService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.loadModels();
  }

  loadModels() {
    this.isLoading = true;
    this.modelService.getMyModels().subscribe({
      next: (data) => {
        this.models = data;
        this.isLoading = false;
      },
      error: () => {
        this.message.error('Failed to load models');
        this.isLoading = false;
      }
    });
  }

  toggleVisibility(model: any) {
    this.modelService.toggleVisibility(model.id).subscribe({
      next: (response) => {
        model.is_public = response.is_public;
        this.message.success(`Model is now ${response.is_public ? 'public' : 'private'}`);
      },
      error: () => {
        this.message.error('Failed to update visibility');
      }
    });
  }

  deleteModel(id: number) {
    this.modelService.deleteModel(id).subscribe({
      next: () => {
        this.message.success('Model deleted successfully');
        this.loadModels();
      },
      error: () => {
        this.message.error('Failed to delete model');
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'active':
        return 'green';
      case 'pending':
        return 'gold';
      case 'rejected':
        return 'red';
      default:
        return 'default';
    }
  }
}
