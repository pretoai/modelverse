export interface ContributorStats {
  rank: number;
  user: {
    id: number;
    username: string;
    avatar_url?: string;
  };
  stats: {
    total_models: number;
    total_upvotes_received: number;
    total_comments_received: number;
    engagement_score: number;
  };
  last_contribution: string;
}

export interface ModelStats {
  rank: number;
  id: number;
  name: string;
  creator: {
    id: number;
    username: string;
  };
  stats: {
    upvote_count: number;
    comment_count: number;
    engagement_score: number;
  };
}

export type LeaderboardTab = 'contributors' | 'models';
export type ContributorSortOption = 'engagement' | 'models' | 'upvotes';
export type ModelSortOption = 'engagement' | 'upvotes' | 'comments';

export interface LeaderboardState {
  activeTab: LeaderboardTab;
  sortBy: ContributorSortOption | ModelSortOption;
  currentPage: number;
  itemsPerPage: number;
  data: Array<ContributorStats | ModelStats>;
  isLoading: boolean;
  error?: string;
  totalCount: number;
}

export interface LeaderboardResponse {
  contributors?: ContributorStats[];
  models?: ModelStats[];
  total_count: number;
}

export interface FetchResult {
  data: (ContributorStats | ModelStats)[];
  totalCount: number;
}