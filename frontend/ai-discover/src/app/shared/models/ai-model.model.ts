export interface AIModel {
  id: string;
  name: string;
  description: string;
  category: string;
  type: string;
  version: string;
  visibility: 'private' | 'public';
  rating: number;
  total_ratings: number;
  downloads: number;
  framework: string;
  top_rated: string;
  created_at: Date;
  updated_at: Date;
  creator: {
    id: string;
    username: string;
    avatar?: string;
  };
}
