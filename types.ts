
export interface InstagramData {
  username: string | null;
  likes_count: string | null;
  views_count: string | null;
  comments_count: string | null;
  shares_count: string | null;
  reposts_count: string | null;
  saves_count: string | null;
  confidence_score?: number | null;
}

export interface AnalysisResult {
  id?: string;
  fileName: string;
  file?: File; // Added to allow retrying failed uploads
  status: 'pending' | 'processing' | 'completed' | 'error' | 'blocked';
  data?: InstagramData;
  error?: string;
  previewUrl?: string;
  processedBy?: 'gemini' | 'local-yolo';
  sourceUrl?: string; 
  sourceType?: 'upload' | 'url' | 'drive_folder';
  driveWebLink?: string; 
}

export interface BoundingBox {
    classId: number;
    className: string;
    score: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}

export interface AccountProfile {
  id: string;
  displayName: string;
  accessCode: string | null; // null if Guest
  avatarId: string; // ID of the selected preset avatar
  status: 'active' | 'paused';
  createdAt: number;
  driveConfig?: DriveConfig;
  webhookUrl?: string;
  // Cache fields for offline/initial load display
  cachedPlanName?: string;
  cachedUsage?: number;
  cachedLimit?: number;
  role?: 'admin' | 'user';
}

export interface AccessCodeData {
  code: string;
  planName: string;
  usage: number;
  limit: number;
  isActive: boolean;
  role: 'admin' | 'user';
}

export interface DriveConfig {
  clientEmail: string;
  privateKey: string; // Stored securely in IndexedDB
  projectId: string;
  enabled: boolean;
  connectedAt: number;
}

export interface UsageLog {
    id?: string;
    accessCode: string;
    name: string;
    timestamp: any; // Firestore Timestamp
    dateKey: string; // YYYY-MM-DD
    monthKey: string; // YYYY-MM
    imagesUploaded: number;
    imagesProcessed: number;
    imagesFailed: number;
    batches: number;
    status: string;
}

export interface CodeUser {
    accessCode: string;
    name: string;
    totalImagesProcessed: number;
    totalBatches: number;
}

export interface Conversation {
  id?: string;
  userId: string;
  participants: string[];
  createdAt: any;
  updatedAt?: any;
  issueType?: string;
  status?: 'open' | 'closed';
}

export interface ChatMessage {
  id?: string;
  senderId: string;
  text: string;
  createdAt: any;
  read: boolean;
}

export interface AppNotification {
  id?: string;
  userId: string;
  title: string;
  body: string;
  type: 'milestone' | 'chat' | 'quote';
  timestamp: any;
  read: boolean;
  link?: string;
}
