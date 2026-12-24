export type NotificationType =
  | "Feedback"
  | "Published"
  | "Rejected"
  | "WriterReply";

export interface Notification {
  id: number;
  articleId: number;
  articleTitle: string;
  feedbackId: number | null;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
}