export interface ProfileStats {
  total_models: number;
  total_downloads: number;
  community_rating: number;
  contribution_level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  total_comments: number;
  total_likes: number;
  joined_date: Date;
}
