import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTreeModule } from 'ng-zorro-antd/tree';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSliderModule } from 'ng-zorro-antd/slider';
import { ModelListComponent } from '../model-list/model-list.component';
import { SearchBarComponent } from '@/app/shared/components/search-bar/search-bar.component';
import { AIModel } from '@/app/shared/models/ai-model.model';
import { ModelService } from '@/app/core/services/model.service';

@Component({
  selector: 'app-discovery',
  templateUrl: './discovery.component.html',
  styleUrls: ['./discovery.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    NzButtonModule,
    NzIconModule,
    NzRadioModule,
    NzSelectModule,
    NzTreeModule,
    NzTagModule,
    NzSliderModule,
    ModelListComponent,
    SearchBarComponent
  ]
})
export class DiscoveryComponent implements OnInit {
  // View state
  viewMode: 'grid' | 'list' = 'grid';
  loading = false;
  
  // Pagination
  currentPage = 1;
  pageSize = 12;
  total = 0;

  // Sorting and filtering
  sortBy = 'trending';
  selectedFrameworks: string[] = [];
  checkedLicenses: string[] = [];
  selectedTags: string[] = [];
  models: AIModel[] = [];

  // Filter options
  frameworks = [
    { value: 'pytorch', label: 'PyTorch', icon: '/assets/icons/pytorch.svg' },
    { value: 'tensorflow', label: 'TensorFlow', icon: '/assets/icons/tensorflow.svg' },
    { value: 'jax', label: 'JAX', icon: '/assets/icons/jax.svg' },
    { value: 'onnx', label: 'ONNX', icon: '/assets/icons/onnx.svg' }
  ];

  licenseNodes = [
    {
      title: 'Open Source',
      key: 'open-source',
      children: [
        { title: 'MIT', key: 'mit', isLeaf: true },
        { title: 'Apache 2.0', key: 'apache', isLeaf: true },
        { title: 'GPL v3', key: 'gpl', isLeaf: true }
      ]
    },
    {
      title: 'Commercial',
      key: 'commercial',
      children: [
        { title: 'Proprietary', key: 'proprietary', isLeaf: true },
        { title: 'Enterprise', key: 'enterprise', isLeaf: true }
      ]
    }
  ];

  popularTags = [
    'Computer Vision',
    'NLP',
    'Image Generation',
    'Text-to-Speech',
    'Speech Recognition',
    'Recommendation',
    'Reinforcement Learning',
    'Time Series'
  ];
  selectedCategory: string | undefined;
  minRating: number = 0;
  maxRating: number = 5;


  get hasActiveFilters(): boolean {
    return this.selectedFrameworks.length > 0 || 
           this.checkedLicenses.length > 0 || 
           this.selectedTags.length > 0 || 
           this.sortBy !== 'trending';
  }

  constructor(private modelService: ModelService) {}

  ngOnInit() {
    this.loadModels();
  }

  isTagSelected(tag: string): boolean {
    return this.selectedTags.includes(tag);
  }

  toggleTag(tag: string) {
    const index = this.selectedTags.indexOf(tag);
    if (index === -1) {
      this.selectedTags.push(tag);
    } else {
      this.selectedTags.splice(index, 1);
    }
    this.loadModels();
  }

  nzEvent(event: any): void {
    // Handle tree node events
  }


  onRatingChange(value: [number, number]): void {
    [this.minRating, this.maxRating] = value;
    // Add any additional logic you need when the rating range changes
  }

  onPageChange(page: any) {
    this.currentPage = Number(page);
    this.loadModels();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadModels();
  }

  resetFilters() {
    this.selectedFrameworks = [];
    this.checkedLicenses = [];
    this.selectedTags = [];
    this.sortBy = 'trending';
    this.loadModels();
  }

  loadModels() {
    this.loading = true;
    
    this.modelService.getModels({
      page: this.currentPage,
      pageSize: this.pageSize,
      framework: this.selectedFrameworks,
      category: this.selectedCategory,
      tags: this.selectedTags,
      ordering: this.sortBy,
      min_rating: this.minRating,
      max_rating: this.maxRating
    }).subscribe({
      next: (response) => {
        this.models = response.results;
        this.total = response.count;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading models:', error);
        this.loading = false;
      }
    });
  }
}
