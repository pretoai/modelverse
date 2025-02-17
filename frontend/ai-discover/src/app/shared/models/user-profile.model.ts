export interface UserProfile {
  id: string;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  profile_picture?: string;
  role: 'user' | 'admin' | 'moderator';
  
  bio?: string;
  skills?: string[];
  interests?: string[];
  location?: string;
  website?: string;
  github_username?: string;
  linkedin_profile?: string;
  
  created_at: Date;
  updated_at: Date;
}
