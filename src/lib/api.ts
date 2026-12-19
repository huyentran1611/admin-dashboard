import axios, { type AxiosInstance } from 'axios';
import { clearAdminToken, getAdminToken } from './auth';
import { config } from './config';
import type {
  ArticleDetail,
  ArticlesQuery,
  Article,
  ChatReply,
  Conversation,
  ConversationSummary,
  DashboardStats,
  Paginated,
  SyncJob,
  SyncState,
} from '@/types/api';

let client: AxiosInstance | undefined;

/** The one Axios client of the app. Created on first use so a missing NEXT_PUBLIC_API_URL fails with a clear message. */
function http(): AxiosInstance {
  if (!client) {
    client = axios.create({ baseURL: config.apiUrl() });
    client.interceptors.request.use((request) => {
      const token = getAdminToken();
      if (token) request.headers.set('Authorization', `Bearer ${token}`);
      return request;
    });
    client.interceptors.response.use(undefined, (error: unknown) => {
      // a rejected admin token ends the admin session; the pages then send the user to /login
      if (axios.isAxiosError(error) && error.response?.status === 401 && getAdminToken()) clearAdminToken();
      return Promise.reject(error);
    });
  }
  return client;
}

// ---- chat (public)
export const sendMessage = (body: { conversationId: string | null; message: string }) =>
  http().post<ChatReply>('/chat/messages', body).then((r) => r.data);
export const listConversations = () => http().get<ConversationSummary[]>('/chat/conversations').then((r) => r.data);
export const getConversation = (id: string) => http().get<Conversation>(`/chat/conversations/${id}`).then((r) => r.data);

// ---- articles
export const listArticles = (query: ArticlesQuery) =>
  http()
    .get<Paginated<Article>>('/articles', {
      params: { page: query.page, limit: query.limit, search: query.search || undefined, status: query.status || undefined },
    })
    .then((r) => r.data);
export const getArticle = (id: string) => http().get<ArticleDetail>(`/articles/${id}`).then((r) => r.data);

// ---- admin (Bearer token)
export const getDashboardStats = () => http().get<DashboardStats>('/dashboard/stats').then((r) => r.data);
export const getSyncHistory = (page: number, limit: number) =>
  http().get<Paginated<SyncJob>>('/sync/history', { params: { page, limit } }).then((r) => r.data);
export const getSyncStatus = () => http().get<SyncState>('/sync/status').then((r) => r.data);
export const triggerSync = () => http().post<SyncJob>('/sync/trigger').then((r) => r.data);
