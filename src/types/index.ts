export interface Generation {
  id: string;
  type: 'image';
  prompt: string;
  style: string;
  width?: number;
  height?: number;
  seed?: number;
  url: string;
  createdAt: string;
  status: 'generating' | 'completed' | 'failed';
  localPath?: string;
}

export interface GenerationRequest {
  prompt: string;
  style: string;
  width?: number;
  height?: number;
  seed?: number;
}

export interface StyleOption {
  id: string;
  name: string;
  description: string;
  preview?: string;
  category: StyleCategory;
}

export type StyleCategory = 'trending' | 'photographic' | 'artistic' | 'digital' | 'cinematic' | 'fantasy' | 'architecture' | 'fashion' | 'nature' | 'abstract';