export type NotificationType = "Feedback" | "Published" | "Rejected";

export interface Notification {
  id: number;
  articleId: number;
  articleTitle: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
}