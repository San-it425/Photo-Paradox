export interface Photo {
  id: string;
  url: string;
  originalUrl?: string;
  userId: string;
  timestamp: any;
  takenAt?: string;
  location?: string;
  description: string;
  tags: string[];
  people: string[];
  restorationStatus: 'none' | 'pending' | 'completed' | 'failed';
  narrativeIds: string[];
}

export interface Narrative {
  id: string;
  userId: string;
  title: string;
  content: string;
  photoIds: string[];
  timestamp: any;
  anchors: string[];
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  photoURL: string;
  createdAt: any;
}
