
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import type { Article, ArticlePaginationResponse } from "@/types/article";

interface AuthResponse {
  id: string;
  email: string;
  roles: string[];
}

type ModalType = "success" | "error" | "warning" | "info" | "confirm";

export default function AdminDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<AuthResponse | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    type: ModalType;
    title: string;
    message: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });

  const showModal = (
    type: ModalType,
    title: string,
    message: string,
    onConfirm?: () => void,
  ) => {
    setModal({ isOpen: true, type, title, message, onConfirm });
  };

  const closeModal = () => {
    setModal((current) => ({
      ...current,
      isOpen: false,
      onConfirm: undefined,
    }));
  };

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const currentUser = await apiRequest<AuthResponse>("/api/auth/me");

        if (!currentUser.roles.includes("Admin")) {
          router.replace(
            currentUser.roles.includes("Writer") ? "/dashboard" : "/login",
          );
          return;
        }

        const data = await apiRequest<ArticlePaginationResponse>(
          "/api/articles?pageNumber=1&pageSize=50",
        );

        if (active) {
          setUser(currentUser);
          setArticles(data.articles);
          setLoading(false);
        }
      } catch {
        router.replace("/login");
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router]);

  const executeArticleStatus = async (
    articleId: number,
    action: "publish" | "reject",
  ) => {
    setProcessingId(articleId);
    setError("");

    try {
      const updatedArticle = await apiRequest<Article>(
        `/api/articles/${articleId}/${action}`,
        { method: "PUT" },
      );

      setArticles((currentArticles) =>
        currentArticles.map((article) =>
          article.id === articleId ? updatedArticle : article,
        ),
      );

      showModal(
        "success",
        action === "publish" ? "Article published" : "Article rejected",
        action === "publish"
          ? "The article has been published successfully."
          : "The article has been rejected successfully.",
      );
    } catch (err) {
      showModal(
        "error",
        "Action failed",
        err instanceof Error ? err.message : "Unable to update the article.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const updateArticleStatus = (
    articleId: number,
    action: "publish" | "reject",
    articleTitle: string,
  ) => {
    showModal(
      "confirm",
      action === "publish" ? "Publish article?" : "Reject article?",
      `Are you sure you want to ${action} "${articleTitle}"?`,
      () => {
        void executeArticleStatus(articleId, action);
      },
    );
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await apiRequest<void>("/api/auth/logout", {
        method: "POST",
      });

      router.replace("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
      showModal(
        "error",
        "Sign out failed",
        "Unable to log out. Please try again.",
      );
    }
  };

  const draftCount = articles.filter(
    (article) => article.status.toLowerCase() === "draft",
  ).length;

  const publishedCount = articles.filter(
    (article) => article.status.toLowerCase() === "published",
  ).length;

  const rejectedCount = articles.filter(
    (article) => article.status.toLowerCase() === "rejected",
  ).length;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F5F3EE]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
          <p className="text-sm text-[#697582]">
            Loading administration workspace...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#F5F3EE] text-[#172536]">
      {/* Administration header */}
      <header className="border-b border-[#DED9CF] bg-[#FFFEFB]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <div>
            <p className="font-serif text-xl font-bold tracking-tight">
              THE BOND
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#697582]">
              Editorial administration
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs text-[#697582]">Signed in as</p>
              <p className="mt-0.5 max-w-48 truncate text-sm font-semibold">
                {user?.email}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg border border-[#DED9CF] px-4 py-2.5 text-sm font-semibold transition hover:border-[#172536] hover:bg-[#172536] hover:text-white disabled:opacity-50"
            >
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
        {/* Page introduction */}
        <section className="mb-9">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-px w-8 bg-[#B58B45]" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58B45]">
              Administration workspace
            </p>
          </div>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight md:text-4xl">
                Editorial control room
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#697582]">
                Oversee submissions, review stories and manage the publication
                of content across The BOND.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#DED9CF] bg-[#FFFEFB] px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F3EE] text-lg">
                ◈
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#697582]">
                  Administrator
                </p>
                <p className="mt-0.5 text-sm font-semibold">Editorial access</p>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-9">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold">
                Publication overview
              </h2>
              <p className="mt-1 text-xs text-[#697582]">
                Overview of the articles currently retrieved.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total articles",
                value: articles.length,
                description: "Articles retrieved",
                symbol: "▤",
              },
              {
                label: "Draft articles",
                value: draftCount,
                description: "Saved as drafts",
                symbol: "✎",
              },
              {
                label: "Published",
                value: publishedCount,
                description: "Live articles",
                symbol: "↗",
              },
              {
                label: "Rejected",
                value: rejectedCount,
                description: "Rejected submissions",
                symbol: "×",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#697582]">
                    {stat.label}
                  </p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F3EE] font-serif text-xl text-[#B58B45]">
                    {stat.symbol}
                  </span>
                </div>

                <p className="mt-5 text-3xl font-bold tabular-nums">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-[#697582]">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Article management */}
        <section className="overflow-hidden rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-[#DED9CF] px-5 py-6 md:flex-row md:items-center md:px-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B58B45]">
                Content management
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold">
                All articles
              </h2>
              <p className="mt-1 text-sm text-[#697582]">
                Open an article to review its content and manage its status.
              </p>
            </div>

            <div className="rounded-lg bg-[#F5F3EE] px-4 py-2 text-xs font-semibold text-[#697582]">
              {articles.length} articles displayed
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {articles.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F3EE] font-serif text-2xl text-[#B58B45]">
                ▤
              </span>
              <h3 className="mt-5 font-serif text-xl font-bold">
                No articles yet
              </h3>
              <p className="mt-2 text-sm text-[#697582]">
                Articles submitted by writers will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DED9CF]">
              {articles.map((article) => {
                const status = article.status.toLowerCase();
                const isProcessing = processingId === article.id;

                const statusStyle =
                  status === "published"
                    ? "bg-green-50 text-green-700 border-green-200"
                    : status === "rejected"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "bg-amber-50 text-amber-700 border-amber-200";

                return (
                  <article
                    key={article.id}
                    className="flex flex-col gap-5 px-5 py-6 transition hover:bg-[#F5F3EE]/50 md:px-7 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <Link
                      href={`/admin/review?id=${article.id}`}
                      className="group flex min-w-0 flex-1 items-start gap-4"
                    >
                      <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5F3EE] font-serif text-lg text-[#B58B45] sm:flex">
                        {article.title.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-lg font-bold transition-colors group-hover:text-[#B58B45]">
                            {article.title}
                          </h3>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusStyle}`}
                          >
                            {article.status}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-[#697582]">
                          {article.author}
                          <span className="mx-2 text-[#B58B45]">·</span>
                          {article.category}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#89929B]">
                          <span>Article #{article.id}</span>
                          <span>Created {formatDate(article.createdAt)}</span>
                        </div>
                      </div>
                    </Link>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <Link
                        href={`/admin/review?id=${article.id}`}
                        className="rounded-lg border border-[#DED9CF] px-4 py-2.5 text-sm font-semibold text-[#172536] transition hover:border-[#B58B45] hover:text-[#B58B45]"
                      >
                        Review article
                      </Link>

                      {status !== "published" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateArticleStatus(
                              article.id,
                              "publish",
                              article.title,
                            )
                          }
                          disabled={processingId !== null}
                          className="rounded-lg bg-[#172536] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263B52] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {isProcessing ? "Processing..." : "Publish"}
                        </button>
                      )}

                      {status !== "published" && status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateArticleStatus(
                              article.id,
                              "reject",
                              article.title,
                            )
                          }
                          disabled={processingId !== null}
                          className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="border-t border-[#DED9CF] bg-[#F5F3EE]/60 px-5 py-4 md:px-7">
            <p className="text-xs leading-5 text-[#697582]">
              Showing the first 50 articles returned by the API. The statistics
              above are calculated from this displayed collection.
            </p>
          </div>
        </section>

        {/* Admin guidance */}
        <section className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B58B45]">
              Editorial responsibility
            </p>
            <h3 className="mt-3 font-serif text-xl font-bold">
              Review before publication.
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#697582]">
              Check article accuracy, writing quality, category and supporting
              materials before approving a submission.
            </p>
          </div>

          <div className="rounded-2xl bg-[#172536] p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D5B77F]">
              Publication workflow
            </p>
            <h3 className="mt-3 font-serif text-xl font-bold">
              Every story deserves a proper review.
            </h3>
            <p className="mt-2 text-sm leading-6 text-white/65">
              Writers submit articles as drafts. Administrators can review,
              publish or reject submissions through the editorial workspace.
            </p>
          </div>
        </section>
      </div>

      {/* Confirmation and feedback modal */}
      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172536]/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
            className="w-full max-w-md rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-7 shadow-2xl"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58B45]">
              {modal.type === "confirm" ? "Confirmation required" : modal.type}
            </p>

            <h2
              id="admin-modal-title"
              className="mt-3 font-serif text-2xl font-bold"
            >
              {modal.title}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#697582]">
              {modal.message}
            </p>

            <div className="mt-7 flex justify-end gap-3">
              {modal.type === "confirm" ? (
                <>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg border border-[#DED9CF] px-4 py-2.5 text-sm font-semibold transition hover:bg-[#F5F3EE]"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const action = modal.onConfirm;
                      closeModal();
                      action?.();
                    }}
                    className="rounded-lg bg-[#172536] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263B52]"
                  >
                    Confirm
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg bg-[#172536] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263B52]"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
