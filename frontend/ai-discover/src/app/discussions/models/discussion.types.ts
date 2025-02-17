export interface Discussion {
  id: number;
  title: string;
  content: string;
  authorId: number;
  authorName: string;
  authorAvatar?: string;
  category: DiscussionCategory;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  upvoteCount: number;
  replyCount: number;
  isUpvoted: boolean;
}

export interface Reply {
  id: number;
  content: string;
  authorId: number;
  authorName: string;
  authorAvatar?: string;
  discussionId: number;
  parentReplyId?: number;
  createdAt: string;
  updatedAt: string;
  upvoteCount: number;
  isUpvoted: boolean;
  mentions: string[];
}

export interface DiscussionCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string;
  discussionCount: number;
}

export type DiscussionSortOption = 'latest' | 'most_upvoted' | 'most_discussed';

export interface PaginatedDiscussionResponse {
  discussions: Discussion[];
  total: number;
}

export interface DiscussionState {
  discussions: Discussion[];
  categories: DiscussionCategory[];
  selectedCategory?: string;
  sortBy: DiscussionSortOption;
  isLoading: boolean;
  error?: string;
  page: number;
  pageSize: number;
  total: number;
}
