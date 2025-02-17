import { AIModel } from "./ai-model.model";

export interface AIModelDetails extends AIModel {
  license?: string;
  intended_use?: string;
  limitations?: string;
  // Training & Performance
  training_data?: {
    dataset_name: string;
    dataset_url: string;
    size: number;
  }[] | string;
  description: string;
  // Model Metadata
  arxiv_id?: string;
  paper_url?: string;
  inference_endpoints?: {
    url: string;
    type: string;
    status: 'active' | 'inactive';
  }[];
  
  // Model Stats
  likes: number;
  downloads_last_month: number;
  total_downloads: number;

  // Technical Details
  model_type: 'Transformers' | 'Safetensors' | string;
  tasks: string[];
  languages: string[];
  
  // Files & Configuration
  files: {
    filename: string;
    size: number;
    last_modified: Date;
    sha: string;
    status: 'Safe' | 'Verified' | string;
  }[];
  
  // Community & Collaboration
  contributors: {
    username: string;
    avatar_url: string;
    profile_url: string;
  }[];
  
  // Repository Info
  repository: {
    main_branch: string;
    commit_count: number;
    last_commit: {
      message: string;
      sha: string;
      date: Date;
    };
  };

  // Discussions & Issues
  discussions: {
    id: number;
    title: string;
    author: string;
    created_at: Date;
    comments_count: number;
    status: 'open' | 'closed';
  }[];

  // Model Usage
  usage_examples: {
    language: string;
    code: string;
    description: string;
  }[];
  

  benchmarks?: {
    name: string;
    score: number;
    comparison?: { [key: string]: number };
  }[];
}
