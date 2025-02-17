import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BehaviorSubject, EMPTY, Observable, Subject } from 'rxjs';
import { catchError, finalize, switchMap, takeUntil, tap } from 'rxjs/operators';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ModelService } from '@/app/shared/services/model.service';
import { ModelVersionService } from '@/app/shared/services/model-version.service';
import { PlaygroundResult } from '@/app/shared/models/playground-result.model';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileSizePipe } from '@/app/shared/pipes/file-size.pipe';
import { TimeAgoPipe } from '@/app/shared/pipes/time-ago.pipe';
import { DurationPipe } from '@/app/shared/pipes/duration.pipe';

interface VersionDiff {
  architecture_changes: {
    added: string[];
    removed: string[];
    modified: {
      [key: string]: {
        before: any;
        after: any;
      }
    }
  };
  performance_changes: {
    metrics: {
      [key: string]: {
        before: number;
        after: number;
        difference: number;
      }
    }
  };
}

interface TrainingOption {
  key: string;
  label: string;
  icon: string;
}

interface DeploymentOption {
  key: string;
  label: string;
  icon: string;
}

interface UseOption {
  key: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-model-details',
  templateUrl: './model-details.component.html',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule, ...ZORRO_MODULES, FileSizePipe, TimeAgoPipe, DurationPipe
  ]
})
export class ModelDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  activeTabIndex = 0;
  // UI States
  loading = false;
  error: string | null = null;
  copying = false;
  liking = false;
  following = false;
  
  // Data
  modelDetails: any = null;
  selectedBranch = 'main';
  fileViewMode: 'tree' | 'list' = 'tree';
  activeTab = 'modelCard';
  
  // Version Comparison
  versionDiff: VersionDiff | null = null;
  selectedVersions: string[] = [];
  
  // Playground
  playgroundVisible = false;
  playgroundConfig = {
    input: '',
    loading: false,
    result: null as PlaygroundResult | null,
    error: null as string | null
  };

  // Live Discussions
  private discussionsSubject = new BehaviorSubject<any[]>([]);
  discussions$ = this.discussionsSubject.asObservable();
  discussions: any[] = [];

  // Options for dropdown menus
  trainOptions: TrainingOption[] = [
    { key: 'fine-tune', label: 'Fine-tune Model', icon: 'experiment' },
    { key: 'train-scratch', label: 'Train from Scratch', icon: 'rocket' },
    { key: 'continue-training', label: 'Continue Training', icon: 'sync' }
  ];

  deployOptions: DeploymentOption[] = [
    { key: 'api', label: 'Deploy as API', icon: 'api' },
    { key: 'docker', label: 'Deploy as Container', icon: 'container' },
    { key: 'edge', label: 'Deploy to Edge', icon: 'cluster' }
  ];

  useOptions: UseOption[] = [
    { key: 'playground', label: 'Try in Playground', icon: 'play-circle' },
    { key: 'code', label: 'Get Code Sample', icon: 'code' },
    { key: 'docs', label: 'View Documentation', icon: 'book' }
  ];

  constructor(
    private route: ActivatedRoute,
    private modelService: ModelService,
    private modelVersionService: ModelVersionService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.initializeModelData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeModelData(): void {
    this.route.params.pipe(
      switchMap(params => {
        if (params['id']) {
          return this.loadModelDetails(params['id']);
        }
        return [];
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }


  loadModelDetails(id: string): Observable<any> {
    this.loading = true;
    return this.modelService.getModelDetails(id).pipe(
      tap(details => {
        this.modelDetails = details;
      }),
      catchError(error => {
        this.error = 'Failed to load model details';
        this.message.error(this.error);
        return EMPTY;
      }),
      finalize(() => {
        this.loading = false;
      })
    );
  }

  // Tab Management
  onTabChange(index: number): void {
    const tabs = ['modelCard', 'files', 'community'];
    this.activeTab = tabs[index];
    
    if (this.activeTab === 'community') {
      this.loadDiscussions();
    }
  }

  // Version Management
  async compareVersions(version1: string, version2: string): Promise<void> {
    try {
      const diff = await this.modelVersionService.compareVersions(
        this.modelDetails.id,
        version1,
        version2
      ).toPromise();
      
      this.versionDiff = diff;
    } catch (error) {
      this.message.error('Failed to compare versions');
    }
  }

  // Playground Management
  async togglePlayground(): Promise<void> {
    this.playgroundVisible = !this.playgroundVisible;
    if (this.playgroundVisible) {
      await this.initializePlayground();
    }
  }

  private async initializePlayground(): Promise<void> {
    try {
      await this.modelVersionService.initializePlayground(this.modelDetails.id).toPromise();
      this.message.success('Playground initialized successfully');
    } catch (error) {
      this.message.error('Failed to initialize playground');
      this.playgroundVisible = false;
    }
  }

  // UI Actions
  async onCopyModelName(): Promise<void> {
    this.copying = true;
    try {
      await navigator.clipboard.writeText(this.modelDetails.name);
      this.message.success('Model name copied to clipboard');
    } catch (error) {
      this.message.error('Failed to copy model name');
    } finally {
      this.copying = false;
    }
  }

// Playground execution
runPlayground(): void {
  this.playgroundConfig.loading = true;
  this.playgroundConfig.error = null;
  
  this.modelVersionService.runPlayground(
    this.modelDetails.id,
    this.playgroundConfig.input
  ).pipe(
    finalize(() => this.playgroundConfig.loading = false),
    takeUntil(this.destroy$)
  ).subscribe({
    next: (result) => {
      this.playgroundConfig.result = result;
    },
    error: (error) => {
      this.playgroundConfig.error = 'Failed to run model';
      this.message.error(this.playgroundConfig.error);
    }
  });
}

// Like model functionality
onLikeModel(): void {
  if (this.liking) return;
  
  this.liking = true;
  
  this.modelVersionService.toggleModelLike(this.modelDetails.id).pipe(
    finalize(() => this.liking = false),
    takeUntil(this.destroy$)
  ).subscribe({
    next: (result) => {
      this.modelDetails = {
        ...this.modelDetails,
        likes: result.likes,
        isLiked: result.liked
      };
      this.message.success(result.liked ? 'Model added to favorites' : 'Model removed from favorites');
    },
    error: () => {
      this.message.error('Failed to update favorite status');
    }
  });
}

// Follow creator functionality
onFollowCreator(): void {
  if (this.following) return;
  
  this.following = true;
  
  this.modelVersionService.toggleCreatorFollow(this.modelDetails.owner.id).pipe(
    finalize(() => this.following = false),
    takeUntil(this.destroy$)
  ).subscribe({
    next: (result) => {
      this.modelDetails = {
        ...this.modelDetails,
        owner: {
          ...this.modelDetails.owner,
          followers: result.followers,
          isFollowed: result.following
        }
      };
      this.message.success(result.following ? 'Now following creator' : 'Unfollowed creator');
    },
    error: () => {
      this.message.error('Failed to update follow status');
    }
  });
}


  // Dropdown Actions
  onTrainOptionSelect(option: string): void {
    switch (option) {
      case 'fine-tune':
        this.navigateToFineTuning();
        break;
      case 'train-scratch':
        this.navigateToTraining();
        break;
      case 'continue-training':
        this.continueTraining();
        break;
    }
  }

  onDeployOptionSelect(option: string): void {
    switch (option) {
      case 'api':
        this.deployAsAPI();
        break;
      case 'docker':
        this.deployAsContainer();
        break;
      case 'edge':
        this.deployToEdge();
        break;
    }
  }

  onUseOptionSelect(option: string): void {
    switch (option) {
      case 'playground':
        this.togglePlayground();
        break;
      case 'code':
        this.showCodeSample();
        break;
      case 'docs':
        this.viewDocumentation();
        break;
    }
  }

  // Training Navigation
  private navigateToFineTuning(): void {
    // Implementation for fine-tuning navigation
  }

  private navigateToTraining(): void {
    // Implementation for training navigation
  }

  private continueTraining(): void {
    // Implementation for continue training
  }

  // Deployment Methods
  private async deployAsAPI(): Promise<void> {
    // Implementation for API deployment
  }

  private async deployAsContainer(): Promise<void> {
    // Implementation for container deployment
  }

  private async deployToEdge(): Promise<void> {
    // Implementation for edge deployment
  }

  // Documentation and Code Samples
  private showCodeSample(): void {
    // Implementation for showing code samples
  }

  private viewDocumentation(): void {
    // Implementation for viewing documentation
  }

  // Discussion Management
  private loadDiscussions(): void {
    this.modelService.getModelDiscussions(this.modelDetails.id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (discussions) => {
        this.discussions = discussions;
        this.discussionsSubject.next(discussions);
      },
      error: (error) => {
        this.message.error('Failed to load discussions');
      }
    });
  }
}