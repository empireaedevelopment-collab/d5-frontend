import { apiRequest } from "@/lib/api";
import type { NewsArticle, NewsSubmission } from "@/types/news";

export const memberNewsService = {
  getPublishedFeed(params: { search?: string; category?: string; page?: number; limit?: number } = {}) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.category && params.category !== "ALL") query.set("category", params.category);
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    return apiRequest<{
      items: NewsArticle[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/news/feed${qs ? `?${qs}` : ""}`);
  },

  getBookmarks(page = 1, limit = 20) {
    return apiRequest<{
      items: Array<{ bookmarkId: string; savedAt: string; article: NewsArticle }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(`/news/bookmarks?page=${page}&limit=${limit}`);
  },

  bookmarkArticle(articleId: string) {
    return apiRequest<{ bookmarked: boolean }>(
      `/news/${encodeURIComponent(articleId)}/bookmark`,
      { method: "POST" }
    );
  },

  removeBookmark(articleId: string) {
    return apiRequest<{ bookmarked: boolean }>(
      `/news/${encodeURIComponent(articleId)}/bookmark`,
      { method: "DELETE" }
    );
  },

  getMySubmissions() {
    return apiRequest<NewsSubmission[]>("/news/submissions");
  },

  createSubmission(payload: {
    title: string;
    category: string;
    summary: string;
    content: string;
    submitNow: boolean;
    mediaType?: "IMAGE" | "CAROUSEL" | "VIDEO";
    coverImageFile?: File | null;
    carouselFiles?: File[];
    mediaItems?: Array<{ url: string; caption?: string | null; order?: number }>;
    videoFile?: File | null;
    videoThumbnailFile?: File | null;
    videoDurationSeconds?: number | null;
  }) {
    const formData = new FormData();
    formData.append("title", payload.title);
    formData.append("category", payload.category);
    formData.append("summary", payload.summary);
    formData.append("content", payload.content);
    formData.append("submitNow", String(payload.submitNow));
    formData.append("mediaType", payload.mediaType || "IMAGE");
    if (payload.coverImageFile) {
      formData.append("coverImage", payload.coverImageFile);
    }
    if (payload.mediaItems?.length) {
      formData.append("mediaItems", JSON.stringify(payload.mediaItems));
    }
    for (const file of payload.carouselFiles ?? []) {
      formData.append("carouselImages", file);
    }
    if (payload.videoFile) {
      formData.append("video", payload.videoFile);
    }
    if (payload.videoThumbnailFile) {
      formData.append("videoThumbnail", payload.videoThumbnailFile);
    }
    if (payload.videoDurationSeconds) {
      formData.append("videoDurationSeconds", String(payload.videoDurationSeconds));
    }
    return apiRequest<NewsSubmission>("/news/submissions", {
      method: "POST",
      body: formData,
    });
  },

  updateSubmission(
    articleId: string,
    payload: {
      title?: string;
      category?: string;
      summary?: string;
      content?: string;
      submitNow?: boolean;
      mediaType?: "IMAGE" | "CAROUSEL" | "VIDEO";
      coverImageFile?: File | null;
      carouselFiles?: File[];
      mediaItems?: Array<{ url: string; caption?: string | null; order?: number }>;
      videoFile?: File | null;
      videoThumbnailFile?: File | null;
      videoDurationSeconds?: number | null;
    }
  ) {
    const formData = new FormData();
    if (payload.title !== undefined) formData.append("title", payload.title);
    if (payload.category !== undefined) formData.append("category", payload.category);
    if (payload.summary !== undefined) formData.append("summary", payload.summary);
    if (payload.content !== undefined) formData.append("content", payload.content);
    if (payload.submitNow !== undefined) formData.append("submitNow", String(payload.submitNow));
    if (payload.mediaType !== undefined) formData.append("mediaType", payload.mediaType);
    if (payload.coverImageFile) formData.append("coverImage", payload.coverImageFile);
    if (payload.mediaItems !== undefined) {
      formData.append("mediaItems", JSON.stringify(payload.mediaItems));
    }
    for (const file of payload.carouselFiles ?? []) {
      formData.append("carouselImages", file);
    }
    if (payload.videoFile) formData.append("video", payload.videoFile);
    if (payload.videoThumbnailFile) formData.append("videoThumbnail", payload.videoThumbnailFile);
    if (payload.videoDurationSeconds) {
      formData.append("videoDurationSeconds", String(payload.videoDurationSeconds));
    }
    return apiRequest<NewsSubmission>(
      `/news/submissions/${encodeURIComponent(articleId)}`,
      {
        method: "PATCH",
        body: formData,
      }
    );
  },

  submitForApproval(articleId: string) {
    return apiRequest<NewsSubmission>(
      `/news/submissions/${encodeURIComponent(articleId)}/submit`,
      { method: "POST" }
    );
  },
};

