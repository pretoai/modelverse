import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// NG-ZORRO imports
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';

interface FilterOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-search-bar',
  template: `
    <div class="bg-white border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Search Header -->
        <div class="mb-6">
          <p class="mt-2 text-gray-600">Discover and explore AI models from our community</p>
        </div>

        <!-- Search Input -->
        <div class="flex flex-col lg:flex-row gap-4">
          <!-- Search Box -->
          <div class="flex-grow">
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span nz-icon nzType="search" class="text-gray-400"></span>
              </span>
              <input
                nz-input
                [(ngModel)]="searchQuery"
                (keyup.enter)="onSearch()"
                class="w-full pl-10 pr-4 py-3 text-gray-900 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                placeholder="Search AI models, tags, or contributors..."
              />
            </div>
          </div>

          <!-- Filters -->
          <div class="flex flex-wrap gap-4">
            <!-- Model Size Filter -->
            <nz-select
              [(ngModel)]="selectedSize"
              class="min-w-[140px]"
              nzAllowClear
              nzPlaceHolder="Model Size"
              [nzCustomTemplate]="sizeTemplate"
            >
              <nz-option *ngFor="let size of modelSizes"
                        [nzValue]="size.value"
                        [nzLabel]="size.label">
              </nz-option>
            </nz-select>
            <ng-template #sizeTemplate let-selected>
              <span class="flex items-center">
                <span nz-icon nzType="database" class="mr-2"></span>
                {{ selected?.nzLabel || 'Model Size' }}
              </span>
            </ng-template>

            <!-- Framework Filter -->
            <nz-select
              [(ngModel)]="selectedFramework"
              class="min-w-[140px]"
              nzAllowClear
              nzPlaceHolder="Framework"
              [nzCustomTemplate]="frameworkTemplate"
            >
              <nz-option *ngFor="let framework of frameworks"
                        [nzValue]="framework.value"
                        [nzLabel]="framework.label">
              </nz-option>
            </nz-select>
            <ng-template #frameworkTemplate let-selected>
              <span class="flex items-center">
                <span nz-icon nzType="code" class="mr-2"></span>
                {{ selected?.nzLabel || 'Framework' }}
              </span>
            </ng-template>

            <!-- License Filter -->
            <nz-select
              [(ngModel)]="selectedLicense"
              class="min-w-[140px]"
              nzAllowClear
              nzPlaceHolder="License"
              [nzCustomTemplate]="licenseTemplate"
            >
              <nz-option *ngFor="let license of licenses"
                        [nzValue]="license.value"
                        [nzLabel]="license.label">
              </nz-option>
            </nz-select>
            <ng-template #licenseTemplate let-selected>
              <span class="flex items-center">
                <span nz-icon nzType="safety-certificate" class="mr-2"></span>
                {{ selected?.nzLabel || 'License' }}
              </span>
            </ng-template>

            <!-- Search Button -->
            <button nz-button 
                    nzType="primary"
                    (click)="onSearch()"
                    class="bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700 text-white min-w-[100px] h-[40px]">
              <span nz-icon nzType="search"></span>
              Search
            </button>
          </div>
        </div>

        <!-- Active Filters -->
        <div *ngIf="hasActiveFilters" class="flex flex-wrap gap-2 mt-4">
          <nz-tag *ngIf="selectedSize"
                  nzMode="closeable"
                  (nzOnClose)="selectedSize = null"
                  class="rounded-full px-3 py-1">
            <span nz-icon nzType="database" class="mr-1"></span>
            {{ getSizeLabel(selectedSize) }}
          </nz-tag>
          <nz-tag *ngIf="selectedFramework"
                  nzMode="closeable"
                  (nzOnClose)="selectedFramework = null"
                  class="rounded-full px-3 py-1">
            <span nz-icon nzType="code" class="mr-1"></span>
            {{ getFrameworkLabel(selectedFramework) }}
          </nz-tag>
          <nz-tag *ngIf="selectedLicense"
                  nzMode="closeable"
                  (nzOnClose)="selectedLicense = null"
                  class="rounded-full px-3 py-1">
            <span nz-icon nzType="safety-certificate" class="mr-1"></span>
            {{ getLicenseLabel(selectedLicense) }}
          </nz-tag>
        </div>
      </div>
    </div>
  `,
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ...ZORRO_MODULES
  ]
})
export class SearchBarComponent implements OnInit {
  searchQuery = '';
  selectedSize: string | null = null;
  selectedFramework: string | null = null;
  selectedLicense: string | null = null;

  modelSizes: FilterOption[] = [
    { value: 'small', label: 'Small (<100MB)' },
    { value: 'medium', label: 'Medium (100MB-1GB)' },
    { value: 'large', label: 'Large (1GB-10GB)' },
    { value: 'xlarge', label: 'Extra Large (>10GB)' }
  ];

  frameworks: FilterOption[] = [
    { value: 'pytorch', label: 'PyTorch' },
    { value: 'tensorflow', label: 'TensorFlow' },
    { value: 'jax', label: 'JAX' },
    { value: 'onnx', label: 'ONNX' }
  ];

  licenses: FilterOption[] = [
    { value: 'mit', label: 'MIT' },
    { value: 'apache', label: 'Apache 2.0' },
    { value: 'gpl', label: 'GPL' },
    { value: 'proprietary', label: 'Proprietary' }
  ];

  constructor(private router: Router) {}

  ngOnInit() {}

  get hasActiveFilters(): boolean {
    return !!(this.selectedSize || this.selectedFramework || this.selectedLicense);
  }

  getSizeLabel(value: string): string {
    return this.modelSizes.find(size => size.value === value)?.label || value;
  }

  getFrameworkLabel(value: string): string {
    return this.frameworks.find(framework => framework.value === value)?.label || value;
  }

  getLicenseLabel(value: string): string {
    return this.licenses.find(license => license.value === value)?.label || value;
  }

  onSearch() {
    const queryParams: any = {};
    
    if (this.searchQuery) {
      queryParams.q = this.searchQuery;
    }
    if (this.selectedSize) {
      queryParams.size = this.selectedSize;
    }
    if (this.selectedFramework) {
      queryParams.framework = this.selectedFramework;
    }
    if (this.selectedLicense) {
      queryParams.license = this.selectedLicense;
    }

    this.router.navigate(['/models'], { queryParams });
  }
}
