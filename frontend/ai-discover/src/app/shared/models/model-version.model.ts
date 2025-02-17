export interface ModelVersion {
  id: number;
  version_number: string;
  changelog: string;
  release_notes: string;
  release_date: string;
  is_active: boolean;
  download_count: number;
  model_file: string | null;
  checksum: string;
  file_size: number;
}
