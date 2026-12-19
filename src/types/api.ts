export type ArticleStatus = 'new' | 'updated' | 'unchanged';
export type SyncStatus = 'running' | 'success' | 'failed';

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ChatSource {
  title: string;
  url: string;
}

export interface ChatReply {
  conversationId: string;
  answer: string;
  sources: ChatSource[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources: ChatSource[];
  createdAt?: string;
}

export interface ConversationSummary {
  id: string;
  preview: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  url: string;
  status: ArticleStatus;
  lastCrawledAt: string;
  lastSyncedAt: string | null;
}

export type ArticleDetail = Article & { content: string | null };

export interface ArticleStats {
  total: number;
  new: number;
  updated: number;
  unchanged: number;
  synced: number;
}

export interface SyncJob {
  id: string;
  status: SyncStatus;
  trigger: 'cron' | 'manual' | 'cli';
  totalArticles: number;
  addedCount: number;
  updatedCount: number;
  skippedCount: number;
  removedCount: number;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface SyncState {
  running: boolean;
  job: SyncJob | null;
}

export interface DashboardStats {
  articles: ArticleStats;
  lastSync: SyncJob | null;
  recentSyncs: SyncJob[];
}

export interface ArticlesQuery {
  page: number;
  limit: number;
  search?: string;
  status?: ArticleStatus;
}
