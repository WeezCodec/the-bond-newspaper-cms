export interface Notification {
  id: number;
  articleId: number;
  articleTitle: string;
  feedbackMessage: string;
  isRead: boolean;
  createdAt: string;
}