
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import type { Article } from "@/types/article";
// import type { Notification } from "@/types/notification";
import FeedbackConversation from "@/app/components/FeedbackConversation";
import { useParams, useRouter, useSearchParams } from "next/navigation";

interface AuthResponse {
  id: string;
  email: string;
  roles: string[];
}

interface ArticleFeedback {
  id: number;
  articleId: number;
  message: string;
  createdAt: string;
  isClosed: boolean;
}

function EditArticleContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const requestedFeedbackId = Number(searchParams.get("feedbackId")) || null;
  const articleId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [article, setArticle] = useState<Article | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [summary, setSummary] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");

  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);

  const [articleFeedback, setArticleFeedback] = useState<ArticleFeedback[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadArticle() {
      try {
        const user = await apiRequest<AuthResponse>("/api/auth/me");

        if (!user.roles.includes("Writer")) {
          router.replace(user.roles.includes("Admin") ? "/admin" : "/login");
          return;
        }

        const loadedArticle = await apiRequest<Article>(
          `/api/articles/${articleId}`,
        );

        if (!active) return;

        setArticle(loadedArticle);
        setTitle(loadedArticle.title);
        setContent(loadedArticle.content);
        setSummary(loadedArticle.summary ?? "");
        setAuthor(loadedArticle.author);
        setCategory(loadedArticle.category);
        setLoading(false);

        // Load feedback notifications for this article.
        // A notification failure must not prevent the editor from loading.
        // Load actual article feedback conversations.
        try {
          const feedback = await apiRequest<ArticleFeedback[]>(
            `/api/articles/${articleId}/feedback`,
          );

          if (!active) return;

          setArticleFeedback(feedback);

          // Automatically open the conversation selected from the inbox.
          if (
            requestedFeedbackId &&
            feedback.some((item) => item.id === requestedFeedbackId)
          ) {
            setActiveConversationId(requestedFeedbackId);
          }
        } catch (feedbackError) {
          console.error("Unable to load article feedback:", feedbackError);
        }
      } catch {
        if (active) {
          router.replace("/dashboard");
        }
      }
    }

    loadArticle();

    return () => {
      active = false;
    };
  }, [articleId, router, requestedFeedbackId]);;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await apiRequest<Article>(`/api/articles/${articleId}`, {
        method: "PUT",
        body: JSON.stringify({
          title,
          content,
          summary: summary || null,
          author,
          category,
        }),
      });

      if (coverImage) {
        const imageData = new FormData();
        imageData.append("image", coverImage);

        await apiRequest(`/api/articles/${articleId}/cover-image`, {
          method: "POST",
          body: imageData,
        });
      }

      if (document) {
        const documentData = new FormData();
        documentData.append("document", document);

        await apiRequest(`/api/articles/${articleId}/document`, {
          method: "POST",
          body: documentData,
        });
      }

      setNotice("Your article has been updated successfully.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        `The update could not be completed fully. Your article may already have been updated, so review it before trying again. ${err instanceof Error ? err.message : ""
        }`,
      );
    } finally {
      setSaving(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F5F3EE]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
          <p className="text-sm text-[#697582]">Loading your article...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#F5F3EE] text-[#172536]">
      {/* Workspace header */}
      <header className="border-b border-[#DED9CF] bg-[#FFFEFB]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <div>
            <p className="font-serif text-xl font-bold tracking-tight">
              THE BOND
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#697582]">
              Writer workspace
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            disabled={saving}
            className="flex items-center gap-2 text-sm font-medium text-[#697582] transition hover:text-[#B58B45] disabled:opacity-50"
          >
            <span aria-hidden="true">←</span>
            <span className="hidden sm:inline">Back to dashboard</span>
            <span className="sm:hidden">Dashboard</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
        {/* Page introduction */}
        <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-8 bg-[#B58B45]" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                Editorial desk
              </p>
            </div>

            <h1 className="font-serif text-3xl font-bold tracking-tight md:text-4xl">
              Edit your article
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#697582]">
              Refine your story, update its details and replace attachments
              whenever necessary.
            </p>
          </div>

          <div className="rounded-xl border border-[#DED9CF] bg-[#FFFEFB] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#697582]">
              Article reference
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums">
              #{articleId}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {notice}
          </div>
        )}

        {/* Editorial feedback */}
        {articleFeedback.length > 0 && (
          <section className="mb-8 overflow-hidden rounded-2xl border border-[#B58B45]/30 bg-[#FFFEFB] shadow-sm">
            <div className="border-b border-[#DED9CF] bg-[#B58B45]/5 px-6 py-5 md:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B58B45]">
                    Editorial feedback
                  </p>
                  <h2 className="mt-2 font-serif text-xl font-bold">
                    Admin review comments
                  </h2>
                  <p className="mt-1 text-sm text-[#697582]">
                    Review these comments before making changes to your article.
                  </p>
                </div>

                <span className="rounded-full border border-[#DED9CF] bg-white px-3 py-1.5 text-xs font-semibold text-[#697582]">
                  {articleFeedback.length}{" "}
                  {articleFeedback.length === 1 ? "comment" : "comments"}
                </span>
              </div>
            </div>

            <div className="space-y-4 p-6 md:p-8">
              {articleFeedback.map((feedback, index) => (
                <div
                  key={feedback.id}
                  className="rounded-xl border border-[#DED9CF] bg-white p-5"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#B58B45]">
                      Feedback {articleFeedback.length - index}
                    </span>

                    <span className="text-xs text-[#697582]">
                      {new Date(feedback.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-[#465463]">
                    {feedback.message}
                  </p>

                  {/* {feedback.feedbackId && ( */}
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveConversationId(
                            activeConversationId === feedback.id
                              ? null
                              : feedback.id,
                          )
                        }
                        className="mt-4 text-xs font-semibold text-[#B58B45] hover:text-[#172536]"
                      >
                        {activeConversationId === feedback.id
                          ? "Hide conversation ↑"
                          : "View conversation and reply →"}
                      </button>

                      {activeConversationId === feedback.id && (
                        <FeedbackConversation
                          feedbackId={feedback.id}
                          isAdmin={false}
                        />
                      )}
                    </>
                  {/* )} */}
                </div>
              ))}
            </div>
          </section>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]"
        >
          {/* Main editing area */}
          <div className="space-y-7">
            <section className="overflow-hidden rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] shadow-sm">
              <div className="border-b border-[#DED9CF] px-6 py-5 md:px-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B58B45]">
                  01 — The story
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold">
                  Article content
                </h2>
                <p className="mt-1 text-sm text-[#697582]">
                  Make changes to your headline, summary and article body.
                </p>
              </div>

              <div className="space-y-6 p-6 md:p-8">
                <div>
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Article headline <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="title"
                    required
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    disabled={saving}
                    className="w-full rounded-xl border border-[#DED9CF] bg-white px-4 py-4 font-serif text-lg font-semibold outline-none transition placeholder:font-sans placeholder:text-base placeholder:font-normal focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10 disabled:opacity-60"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="summary"
                      className="text-sm font-semibold"
                    >
                      Article summary
                    </label>
                    <span className="text-xs text-[#697582]">Optional</span>
                  </div>
                  <textarea
                    id="summary"
                    rows={3}
                    value={summary}
                    onChange={(event) => setSummary(event.target.value)}
                    disabled={saving}
                    placeholder="A short introduction to your story..."
                    className="w-full resize-y rounded-xl border border-[#DED9CF] bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10 disabled:opacity-60"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="content"
                      className="text-sm font-semibold"
                    >
                      Full article <span className="text-red-500">*</span>
                    </label>
                    <span className="text-xs tabular-nums text-[#697582]">
                      {content.trim()
                        ? content.trim().split(/\s+/).length
                        : 0}{" "}
                      words
                    </span>
                  </div>

                  <textarea
                    id="content"
                    required
                    rows={18}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    disabled={saving}
                    className="w-full resize-y rounded-xl border border-[#DED9CF] bg-white px-4 py-4 text-sm leading-7 outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10 disabled:opacity-60"
                  />

                  <p className="mt-2 text-xs leading-5 text-[#697582]">
                    Review your paragraphs, spelling and supporting details
                    before saving.
                  </p>
                </div>
              </div>
            </section>

            {/* Article details */}
            <section className="overflow-hidden rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] shadow-sm">
              <div className="border-b border-[#DED9CF] px-6 py-5 md:px-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B58B45]">
                  02 — Publication details
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold">
                  Article information
                </h2>
              </div>

              <div className="grid gap-5 p-6 md:grid-cols-2 md:p-8">
                <div>
                  <label
                    htmlFor="author"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Author name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="author"
                    required
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                    disabled={saving}
                    className="w-full rounded-xl border border-[#DED9CF] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Article category <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="category"
                    required
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    disabled={saving}
                    className="w-full rounded-xl border border-[#DED9CF] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10 disabled:opacity-60"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <section className="overflow-hidden rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] shadow-sm">
              <div className="border-b border-[#DED9CF] px-5 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B58B45]">
                  03 — Media desk
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold">
                  Manage attachments
                </h2>
                <p className="mt-1 text-sm leading-5 text-[#697582]">
                  Replace existing files or keep the current attachments.
                </p>
              </div>

              <div className="space-y-5 p-5">
                {/* Cover image */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label
                      htmlFor="cover"
                      className="text-sm font-semibold"
                    >
                      Cover image
                    </label>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#697582]">
                      Optional
                    </span>
                  </div>

                  {article?.coverImagePath && (
                    <div className="mb-3 overflow-hidden rounded-xl border border-[#DED9CF] bg-[#F5F3EE]">
                      <img
                        src={`/backend-api/api/articles/${articleId}/cover-image`}
                        alt="Current article cover"
                        className="h-40 w-full object-cover"
                      />
                      <p className="px-3 py-2 text-xs text-[#697582]">
                        Current cover image
                      </p>
                    </div>
                  )}

                  <label
                    htmlFor="cover"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#DED9CF] bg-[#F5F3EE]/60 p-6 text-center transition hover:border-[#B58B45] hover:bg-[#B58B45]/5"
                  >
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#B58B45] shadow-sm">
                      ▧
                    </span>
                    <span className="text-sm font-semibold">
                      {coverImage ? "Choose another image" : "Replace image"}
                    </span>
                    <span className="mt-1 text-xs text-[#697582]">
                      JPG or PNG
                    </span>
                    <input
                      id="cover"
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      disabled={saving}
                      onChange={(event) =>
                        setCoverImage(event.target.files?.[0] ?? null)
                      }
                      className="sr-only"
                    />
                  </label>

                  {coverImage ? (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-[#F5F3EE] p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {coverImage.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#697582]">
                          {formatFileSize(coverImage.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setCoverImage(null)}
                        className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-5 text-[#697582]">
                      Selecting a new image will replace the existing one.
                    </p>
                  )}
                </div>

                <div className="border-t border-[#DED9CF]" />

                {/* Article document */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label
                      htmlFor="document"
                      className="text-sm font-semibold"
                    >
                      Article document
                    </label>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#697582]">
                      Optional
                    </span>
                  </div>

                  {article?.documentPath && (
                    <div className="mb-3 flex items-center gap-3 rounded-xl border border-[#DED9CF] bg-[#F5F3EE] p-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-lg text-[#B58B45]">
                        ▤
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {article.documentFileName || "Current document"}
                        </p>
                        <p className="mt-1 text-[11px] text-[#697582]">
                          Existing attachment
                        </p>
                      </div>
                    </div>
                  )}

                  <label
                    htmlFor="document"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#DED9CF] bg-[#F5F3EE]/60 p-6 text-center transition hover:border-[#B58B45] hover:bg-[#B58B45]/5"
                  >
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#B58B45] shadow-sm">
                      ▤
                    </span>
                    <span className="text-sm font-semibold">
                      {document
                        ? "Choose another document"
                        : "Replace document"}
                    </span>
                    <span className="mt-1 text-xs text-[#697582]">
                      PDF, DOC or DOCX
                    </span>
                    <input
                      id="document"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      disabled={saving}
                      onChange={(event) =>
                        setDocument(event.target.files?.[0] ?? null)
                      }
                      className="sr-only"
                    />
                  </label>

                  {document ? (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-[#F5F3EE] p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {document.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#697582]">
                          {formatFileSize(document.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setDocument(null)}
                        className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-5 text-[#697582]">
                      Leave empty to retain the existing document.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Editing information */}
            <section className="rounded-2xl border border-[#DED9CF] bg-[#172536] p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D5B77F]">
                Editing reminder
              </p>
              <h3 className="mt-3 font-serif text-lg font-bold">
                Keep your story accurate.
              </h3>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Review your changes carefully. Your existing article remains
                in your workspace while you update its content and attachments.
              </p>
              <div className="mt-5 border-t border-white/15 pt-4">
                <p className="text-xs leading-5 text-white/70">
                  Existing attachments are retained unless you upload
                  replacements.
                </p>
              </div>
            </section>

            {/* Actions */}
            <div className="space-y-3">
              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172536] px-5 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263B52] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Saving changes...
                  </>
                ) : (
                  <>
                    Save changes <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => router.push("/dashboard")}
                className="w-full rounded-xl border border-[#DED9CF] bg-[#FFFEFB] px-5 py-3.5 text-sm font-semibold text-[#697582] transition hover:border-[#172536] hover:text-[#172536] disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default function EditArticlePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#F5F3EE]">
          <div className="text-center">
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
            <p className="text-sm text-[#697582]">Loading editor...</p>
          </div>
        </main>
      }
    >
      <EditArticleContent />
    </Suspense>
  );
}
