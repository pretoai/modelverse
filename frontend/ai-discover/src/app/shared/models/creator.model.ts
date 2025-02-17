export interface Creator {
  id: string;
  username: string;
  email: string;
  bio: string | null;
  profile_picture: string | null;
  total_contributions: number;
  trust_score: number;
  experience_points: number;
  current_level: number;
  is_enterprise_verified: boolean;
  enterprise_company: string | null;
}
