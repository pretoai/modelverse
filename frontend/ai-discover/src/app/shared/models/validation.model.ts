import { Creator } from './creator.model';

export interface Validation {
  id: number;
  is_validated: boolean;
  validation_date: string;
  validated_by: Creator;
  validation_notes: string;
  security_scan_status: string;
  content_review_status: string;
}
