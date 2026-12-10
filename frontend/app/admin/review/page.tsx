"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import ArticleReader from "@/app/components/ArticleReader";
import type { Article, ArticleFeedback } from "@/types/article";

type ArticleAction = "publish" | "reject";

function ArticleReaderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const articleId = searchParams.get("id");

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const [pendingAction, setPendingAction] = useState<ArticleAction | null>(
    null,
  );

  const [feedback, setFeedback] = useState("");

  const [feedbackHistory, setFeedbackHistory] = useState<ArticleFeedback[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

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

        const data = await apiRequest<Article>(`/api/articles/${articleId}`);

        setArticle(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load this article.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadArticle();
  }, [articleId]);

  const executeArticleAction = async (action: ArticleAction) => {
    if (!article) return;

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
    if (!article || !feedback.trim()) return;

    try {
      setProcessing(true);
      setError("");

      await apiRequest<ArticleFeedback>(
        `/api/articles/${article.id}/feedback`,
        {
          method: "POST",
          body: JSON.stringify({
            message: feedback.trim(),
          }),
        },
      );

      setFeedback("");
      await loadFeedback();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit feedback.",
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F5F3EE] flex items-center justify-center">
        <p className="text-[#172536]/60">Loading article...</p>
      </main>
    );
  }

  if (error && !article) {
    return (
      <main className="min-h-screen bg-[#F5F3EE] flex flex-col items-center justify-center px-6">
        <h1 className="text-3xl font-serif text-[#172536]">
          Article unavailable
        </h1>

        <p className="mt-3 text-gray-600">{error}</p>

        <Link href="/admin/articles" className="mt-6 text-[#B58B45] underline">
          Return to articles
        </Link>
      </main>
    );
  }

  if (!article) return null;

  const status = article.status.toLowerCase();

  const loadFeedback = async () => {
    if (!articleId) return;

    try {
      setFeedbackLoading(true);

      const data = await apiRequest<ArticleFeedback[]>(
        `/api/articles/${articleId}/feedback`,
      );
      setFeedbackHistory(data);
    } catch (err) {
      console.error("Unable to load feedback:", err);
    } finally {
      setFeedbackLoading(false);
    }
  };

  // useEffect(() => {
  //   if (articleId) {
  //     loadFeedback();
  //   }
  // }, [articleId]);

  return (
    <main className="min-h-screen bg-[#F5F3EE]">
      <header className="border-b border-gray-200 px-6 py-5">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <Link
            href="/admin/articles"
            className="text-2xl font-serif font-bold text-[#172536]"
          >
            THE BOND
          </Link>

          <button
            onClick={() => router.push("/admin")}
            className="text-sm text-[#172536] hover:text-[#B58B45]"
          >
            Back to dashboard
          </button>
        </div>
      </header>

      <ArticleReader article={article} />

      {/* Admin review panel */}
      <section className="mx-auto max-w-4xl px-6 pb-12">
        <div className="rounded-xl border border-[#172536]/10 bg-white p-6">
          <h2 className="font-serif text-2xl font-bold text-[#172536]">
            Article Review
          </h2>

          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-gray-500">Current status:</span>

            <span
              className={`rounded-full px-3 py-1 font-medium capitalize ${
                status === "published"
                  ? "bg-green-100 text-green-700"
                  : status === "rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-700"
              }`}
            >
              {article.status}
            </span>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {status !== "published" && (
              <button
                onClick={() => setPendingAction("publish")}
                disabled={processing}
                className="rounded-lg bg-[#172536] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#263b52] disabled:opacity-50"
              >
                Publish article
              </button>
            )}

            {status !== "published" && status !== "rejected" && (
              <button
                onClick={() => setPendingAction("reject")}
                disabled={processing}
                className="rounded-lg border border-red-200 px-5 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
              >
                Reject article
              </button>
            )}
          </div>

          {processing && (
            <p className="mt-3 text-sm text-gray-500">
              Updating article status...
            </p>
          )}

          {/* Editorial feedback */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Editorial Feedback
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Provide suggestions or corrections for the writer.
            </p>

            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              maxLength={2000}
              placeholder="Write your feedback here..."
              className="mt-4 w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
            />

            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {feedback.length}/2000 characters
              </span>

              <button
                onClick={submitFeedback}
                disabled={!feedback.trim() || processing}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing ? "Submitting..." : "Send Feedback"}
              </button>
            </div>

            <div className="mt-8">
              <h4 className="font-semibold text-gray-900">Previous Feedback</h4>

              {feedbackLoading ? (
                <p className="mt-3 text-sm text-gray-500">
                  Loading feedback...
                </p>
              ) : feedbackHistory.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">
                  No feedback has been submitted yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {feedbackHistory.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-gray-200 bg-gray-50 p-4"
                    >
                      <p className="whitespace-pre-wrap text-sm text-gray-700">
                        {item.message}
                      </p>

                      <p className="mt-3 text-xs text-gray-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Confirmation modal */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172536]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#F5F3EE] p-7 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
              Confirmation
            </p>

            <h2 className="mt-3 font-serif text-2xl font-bold">
              {pendingAction === "publish"
                ? "Publish article?"
                : "Reject article?"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#172536]/70">
              Are you sure you want to {pendingAction} "{article.title}"?
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setPendingAction(null)}
                className="rounded-lg border border-[#172536]/20 px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={() => executeArticleAction(pendingAction)}
                className="rounded-lg bg-[#172536] px-5 py-2 text-sm font-medium text-white"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-8 border-t border-gray-200 px-6 py-8 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} THE BOND. All rights reserved.
      </footer>
    </main>
  );
}

export default function ArticleReaderPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F5F3EE] flex items-center justify-center">
          <p className="text-[#172536]/60">Loading article...</p>
        </main>
      }
    >
      <ArticleReaderContent />
    </Suspense>
  );
}
