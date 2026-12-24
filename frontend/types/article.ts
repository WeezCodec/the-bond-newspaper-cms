export interface Article {
    id: number;
    title: string;
    content: string;
    summary: string | null;
    author: string;
    category: string;
    status: string;
    createdAt: string;
    updatedAt: string | null;
    coverImagePath: string | null;
    coverImageContentType: string | null;
    coverImageSizeBytes: number | null;
    documentPath: string | null;
    documentFileName: string | null;
    documentContentType: string | null;
    documentSizeBytes: number | null
}

export interface ArticlePaginationResponse {
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
    articles: Article[];
}

export interface ArticleFeedback {
    id: number;
    articleId: number;
    message: string;
    createdAt: string;
    isClosed: boolean;
}