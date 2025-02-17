import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { ModelVerificationService, VerifiedModel } from '../../services/model-verification.service';

@Component({
  selector: 'app-verified-models-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzIconModule,
    NzTagModule,
    NzSpinModule,
    NzInputModule,
    NzSelectModule,
    NzToolTipModule
  ],
  template: `
    <div class="container mx-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold">Verified Models</h2>
        
        <div class="flex space-x-4">
          <div class="w-64">
            <input
              nz-input
              [(ngModel)]="searchText"
              (ngModelChange)="onSearch()"
              placeholder="Search models or companies"
            />
          </div>
          
          <nz-select
            [(ngModel)]="sortBy"
            (ngModelChange)="onSort()"
            class="w-48"
          >
            <nz-option nzValue="latest" nzLabel="Latest First"></nz-option>
            <nz-option nzValue="oldest" nzLabel="Oldest First"></nz-option>
            <nz-option nzValue="company" nzLabel="Company Name"></nz-option>
          </nz-select>
        </div>
      </div>

      <nz-table
        #basicTable
        [nzData]="filteredModels"
        [nzLoading]="isLoading"
        [nzPageSize]="10"
        class="bg-white rounded-lg shadow"
      >
        <thead>
          <tr>
            <th>Company</th>
            <th>Model</th>
            <th>Capabilities</th>
            <th>Verification Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let model of basicTable.data">
            <td>
              <div class="flex items-center space-x-2">
                <span class="font-medium">{{ model.companyName }}</span>
                <i 
                  nz-icon 
                  nzType="check-circle" 
                  nzTheme="fill" 
                  class="text-blue-500"
                  nz-tooltip
                  [nzTooltipTitle]="'Verified on ' + (model.verificationDate | date)"
                ></i>
              </div>
              <a [href]="model.website" target="_blank" class="text-sm text-blue-600">
                {{ model.website }}
              </a>
            </td>
            <td>
              <a [href]="model.modelLink" target="_blank" class="text-blue-600 hover:underline">
                {{ model.modelName }}
              </a>
            </td>
            <td>
              <div class="flex flex-wrap gap-1">
                <nz-tag *ngFor="let capability of model.capabilities">
                  {{ capability }}
                </nz-tag>
              </div>
            </td>
            <td>{{ model.verificationDate | date }}</td>
            <td>
              <nz-tag [nzColor]="'blue'" class="flex items-center space-x-1">
                <i nz-icon nzType="check-circle"></i>
                <span>Verified</span>
              </nz-tag>
            </td>
          </tr>
        </tbody>
      </nz-table>
    </div>
  `
})
export class VerifiedModelsListComponent implements OnInit {
  verifiedModels: VerifiedModel[] = [];
  filteredModels: VerifiedModel[] = [];
  isLoading = true;
  searchText = '';
  sortBy = 'latest';

  constructor(private modelVerificationService: ModelVerificationService) {}

  ngOnInit() {
    this.loadVerifiedModels();
  }

  private loadVerifiedModels() {
    this.isLoading = true;
    this.modelVerificationService.getVerifiedModels().subscribe({
      next: (models) => {
        this.verifiedModels = models;
        this.filteredModels = models;
        this.isLoading = false;
      },
      error: () => {
        this.verifiedModels = [];
        this.filteredModels = [];
        this.isLoading = false;
      }
    });
  }

  onSearch() {
    if (!this.searchText) {
      this.filteredModels = this.verifiedModels;
      return;
    }

    const searchLower = this.searchText.toLowerCase();
    this.filteredModels = this.verifiedModels.filter(model => {
      return (
        model.companyName.toLowerCase().includes(searchLower) ||
        model.modelName.toLowerCase().includes(searchLower) ||
        (model.capabilities || []).some(cap => cap.toLowerCase().includes(searchLower))
      );
    });
  }

  onSort() {
    this.filterAndSortModels();
  }

  filterAndSortModels() {
    // Apply search filter
    this.filteredModels = this.verifiedModels.filter(model => {
      const searchLower = this.searchText.toLowerCase();
      return (
        model.companyName.toLowerCase().includes(searchLower) ||
        model.modelName.toLowerCase().includes(searchLower) ||
        (model.capabilities || []).some((cap: string) => 
          cap.toLowerCase().includes(searchLower)
        )
      );
    });

    // Apply sorting
    this.filteredModels.sort((a, b) => {
      switch (this.sortBy) {
        case 'latest':
          return new Date(b.verificationDate).getTime() - 
                 new Date(a.verificationDate).getTime();
        case 'oldest':
          return new Date(a.verificationDate).getTime() - 
                 new Date(b.verificationDate).getTime();
        case 'company':
          return a.companyName.localeCompare(b.companyName);
        default:
          return 0;
      }
    });
  }
}
