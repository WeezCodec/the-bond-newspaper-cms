
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import ArticleReader from "@/app/components/ArticleReader";
import type { Article, ArticleFeedback } from "@/types/article";
import FeedbackConversation from "@/app/components/FeedbackConversation";

type ArticleAction = "publish" | "reject";

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function ArticleReaderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const articleId = searchParams.get("id");

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const [pendingAction, setPendingAction] =
    useState<ArticleAction | null>(null);

  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [feedbackHistory, setFeedbackHistory] = useState<ArticleFeedback[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  const loadFeedback = useCallback(async (id: number) => {
    try {
      setFeedbackLoading(true);
      setFeedbackError("");

      const data = await apiRequest<ArticleFeedback[]>(
        `/api/articles/${id}/feedback`,
      );

      setFeedbackHistory(data);
    } catch (err) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : "Unable to load previous feedback.",
      );
    } finally {
      setFeedbackLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadArticle() {
      if (!articleId) {
        setError("No article ID was provided.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await apiRequest<Article>(
          `/api/articles/${articleId}`,
        );

        setArticle(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this article.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadArticle();
  }, [articleId]);

  useEffect(() => {
    if (articleId) {
      loadFeedback(Number(articleId));
    }
  }, [articleId, loadFeedback]);

  const executeArticleAction = async (action: ArticleAction) => {
    if (!article || processing) return;

    try {
      setProcessing(true);
      setError("");
      setPendingAction(null);

      const updatedArticle = await apiRequest<Article>(
        `/api/articles/${article.id}/${action}`,
        { method: "PUT" },
      );

      setArticle(updatedArticle);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${action} this article.`,
      );
    } finally {
      setProcessing(false);
    }
  };

  const submitFeedback = async () => {
    if (!article || !feedback.trim() || processing) return;

    try {
      setProcessing(true);
      setError("");

      const createdFeedback = await apiRequest<ArticleFeedback>(
        `/api/articles/${article.id}/feedback`,
        {
          method: "POST",
          body: JSON.stringify({
            message: feedback.trim(),
          }),
        },
      );

      setFeedback("");
      setActiveConversationId(createdFeedback.id);
      await loadFeedback(article.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit feedback.",
      );
    } finally {
      setProcessing(false);
    }
  };


  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F3EE]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
          <p className="mt-5 text-sm text-[#697582]">
            Preparing editorial review...
          </p>
        </div>
      </main>
    );
  }

  if (error && !article) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F3EE] px-6">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B58B45]">
          THE BOND · EDITORIAL
        </span>

        <h1 className="mt-5 font-serif text-3xl font-bold text-[#172536]">
          Article unavailable
        </h1>

        <p className="mt-3 max-w-md text-center text-sm text-[#697582]">
          {error}
        </p>

        <Link
          href="/admin"
          className="mt-7 rounded-lg bg-[#172536] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263B52]"
        >
          Return to dashboard
        </Link>
      </main>
    );
  }

  if (!article) return null;

  const status = article.status.toLowerCase();

  const statusStyles =
    status === "published"
      ? "border-green-200 bg-green-50 text-green-700"
      : status === "rejected"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-[#D5B77F]/50 bg-[#D5B77F]/15 text-[#967033]";

  return (
    <main className="min-h-screen bg-[#F5F3EE] text-[#172536]">
      <header className="sticky top-0 z-30 border-b border-[#DED9CF] bg-[#FFFEFB]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/admin" className="group">
            <span className="font-serif text-2xl font-bold tracking-tight text-[#172536]">
              THE BOND
            </span>
            <span className="ml-3 hidden border-l border-[#DED9CF] pl-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#697582] sm:inline-block">
              Editorial desk
            </span>
          </Link>

          <button
            onClick={() => router.push("/admin")}
            className="flex items-center gap-2 rounded-lg border border-[#DED9CF] px-4 py-2.5 text-sm font-semibold text-[#172536] transition hover:border-[#B58B45] hover:bg-[#F5F3EE]"
          >
            <span aria-hidden="true">←</span>
            Back to dashboard
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:py-10">
        <section className="mb-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#B58B45]">
                Editorial management / Article review
              </p>

              <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl">
                Review article
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#697582]">
                Read the submission, evaluate its quality, and provide
                editorial direction before making a publishing decision.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-wider text-[#697582]">
                Article status
              </span>

              <span
                className={`rounded-full border px-4 py-2 text-xs font-bold capitalize ${statusStyles}`}
              >
                {article.status}
              </span>
            </div>
          </div>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#DED9CF] bg-[#DED9CF] sm:grid-cols-3">
          <div className="bg-[#FFFEFB] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#697582]">
              Article title
            </p>
            <p className="mt-2 line-clamp-2 text-sm font-semibold text-[#172536]">
              {article.title}
            </p>
          </div>

          <div className="bg-[#FFFEFB] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#697582]">
              Author
            </p>
            <p className="mt-2 text-sm font-semibold text-[#172536]">
              {article.author}
            </p>
          </div>

          <div className="bg-[#FFFEFB] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#697582]">
              Category
            </p>
            <p className="mt-2 text-sm font-semibold text-[#172536]">
              {article.category}
            </p>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="font-bold">!</span>
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="min-w-0 overflow-hidden rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] shadow-sm">
            <div className="flex items-center justify-between border-b border-[#DED9CF] px-5 py-4 sm:px-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                  Reading desk
                </p>
                <h2 className="mt-1 font-serif text-xl font-bold text-[#172536]">
                  Submitted article
                </h2>
              </div>

              <span className="hidden rounded-md bg-[#F5F3EE] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#697582] sm:inline-block">
                Editorial preview
              </span>
            </div>

            <div className="min-w-0">
              <ArticleReader article={article} />
            </div>
          </section>

          <aside className="space-y-6 xl:sticky xl:top-24">
            <section className="rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172536] text-lg text-[#D5B77F]">
                  ✦
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                    Editorial decision
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-bold">
                    Review controls
                  </h2>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-[#697582]">
                Choose whether this submission is ready for publication or
                should be rejected.
              </p>

              <div className="mt-6 space-y-3">
                {status !== "published" && (
                  <button
                    onClick={() => setPendingAction("publish")}
                    disabled={processing}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#172536] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263B52] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Publish article
                    <span aria-hidden="true">→</span>
                  </button>
                )}

                {status !== "published" && status !== "rejected" && (
                  <button
                    onClick={() => setPendingAction("reject")}
                    disabled={processing}
                    className="w-full rounded-lg border border-red-200 px-5 py-3.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Reject article
                  </button>
                )}

                {status === "published" && (
                  <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                    <p className="text-sm font-semibold text-green-800">
                      This article is published.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-green-700">
                      No further publishing action is required.
                    </p>
                  </div>
                )}

                {status === "rejected" && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-800">
                      This article has been rejected.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-red-700">
                      You can still publish it if you decide to approve the
                      submission.
                    </p>
                  </div>
                )}
              </div>

              {processing && (
                <p className="mt-4 text-center text-xs text-[#697582]">
                  Processing your request...
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-6 shadow-sm">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                  Writer communication
                </p>
                <h2 className="mt-1 font-serif text-xl font-bold">
                  Editorial feedback
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#697582]">
                  Share corrections, suggestions, or improvements with the
                  article's writer.
                </p>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="editorial-feedback"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#172536]"
                >
                  Your message
                </label>

                <textarea
                  id="editorial-feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={6}
                  maxLength={2000}
                  placeholder="Write clear and constructive feedback..."
                  className="w-full resize-y rounded-xl border border-[#DED9CF] bg-[#F5F3EE]/50 p-4 text-sm leading-6 text-[#172536] outline-none transition placeholder:text-[#697582]/70 focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                />

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[11px] text-[#697582]">
                    Maximum 2,000 characters
                  </span>
                  <span className="text-xs font-medium tabular-nums text-[#697582]">
                    {feedback.length}/2000
                  </span>
                </div>

                <button
                  onClick={submitFeedback}
                  disabled={!feedback.trim() || processing}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#B58B45] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#967033] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {processing ? "Sending..." : "Send feedback"}
                  {!processing && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                    Communication history
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-bold">
                    Previous feedback
                  </h2>
                </div>

                <span className="rounded-full bg-[#F5F3EE] px-3 py-1 text-xs font-bold text-[#172536]">
                  {feedbackHistory.length}
                </span>
              </div>

              {feedbackLoading ? (
                <div className="py-8 text-center">
                  <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
                  <p className="mt-3 text-xs text-[#697582]">
                    Loading feedback...
                  </p>
                </div>
              ) : feedbackError ? (
                <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3">
                  <p className="text-xs leading-5 text-red-700">
                    {feedbackError}
                  </p>
                  <button
                    onClick={() => loadFeedback(article.id)}
                    className="mt-2 text-xs font-bold text-red-800 underline"
                  >
                    Try again
                  </button>
                </div>
              ) : feedbackHistory.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-[#DED9CF] bg-[#F5F3EE]/50 px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-[#172536]">
                    No feedback yet
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#697582]">
                    Feedback messages sent to the writer will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {feedbackHistory.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[#DED9CF] bg-[#F5F3EE]/50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#B58B45]">
                          {item.isClosed ? "Closed conversation" : "Open conversation"}
                        </span>

                        <span className="text-xs text-[#697582]">
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#263B52]">
                        {item.message}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          setActiveConversationId(
                            activeConversationId === item.id ? null : item.id,
                          )
                        }
                        className="mt-4 text-xs font-semibold text-[#B58B45] hover:text-[#172536]"
                      >
                        {activeConversationId === item.id
                          ? "Hide conversation ↑"
                          : "Open conversation →"}
                      </button>

                      {activeConversationId === item.id && (
                        <FeedbackConversation
                          feedbackId={item.id}
                          isAdmin={true}
                        />
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>

        <footer className="mt-12 border-t border-[#DED9CF] py-6 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#697582]">
            THE BOND · Editorial management workspace
          </p>
        </footer>
      </div>

      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172536]/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-7 shadow-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#B58B45]">
              Confirmation required
            </p>

            <h2 className="mt-3 font-serif text-2xl font-bold text-[#172536]">
              {pendingAction === "publish"
                ? "Publish this article?"
                : "Reject this article?"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#697582]">
              Are you sure you want to {pendingAction}{" "}
              <span className="font-semibold text-[#172536]">
                "{article.title}"
              </span>
              ?
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setPendingAction(null)}
                disabled={processing}
                className="rounded-lg border border-[#DED9CF] px-5 py-3 text-sm font-semibold text-[#172536] transition hover:bg-[#F5F3EE] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={() => executeArticleAction(pendingAction)}
                disabled={processing}
                className={`rounded-lg px-5 py-3 text-sm font-semibold text-white transition disabled:opacity-50 ${pendingAction === "reject"
                  ? "bg-red-700 hover:bg-red-800"
                  : "bg-[#172536] hover:bg-[#263B52]"
                  }`}
              >
                {processing ? "Processing..." : "Confirm decision"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ArticleReaderPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F5F3EE]">
          <p className="text-sm text-[#697582]">
            Loading editorial workspace...
          </p>
        </main>
      }
    >
      <ArticleReaderContent />
    </Suspense>
  );
}
