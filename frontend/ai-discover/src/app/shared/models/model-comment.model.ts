import { UserProfile } from './user-profile.model';

export interface ModelComment {
  id: string;
  content: string;
  created_at: Date;
  user: {
    id: string;
    username: string;
    avatar?: string;
  };
}
