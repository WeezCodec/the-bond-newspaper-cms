
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import type { Article, ArticlePaginationResponse } from "@/types/article";
import NotificationPanel from "@/app/components/NotificationPanel";
import WriterMessageInbox from "@/app/components/WriterMessageInbox";

interface AuthResponse {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
}

type ModalType = "success" | "error" | "confirm";

interface ModalState {
  isOpen: boolean;
  type: ModalType;
  title: string;
  message: string;
  onConfirm?: () => void;
}

const initialModal: ModalState = {
  isOpen: false,
  type: "confirm",
  title: "",
  message: "",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "published":
      return "bg-green-50 text-green-700 border-green-200";
    case "rejected":
      return "bg-red-50 text-red-700 border-red-200";
    case "draft":
      return "bg-[#F5F3EE] text-[#697582] border-[#DED9CF]";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export default function WriterDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<AuthResponse | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [modal, setModal] = useState<ModalState>(initialModal);

  const showModal = (
    type: ModalType,
    title: string,
    message: string,
    onConfirm?: () => void,
  ) => {
    setModal({ isOpen: true, type, title, message, onConfirm });
  };

  const closeModal = () => {
    setModal(initialModal);
  };

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const currentUser = await apiRequest<AuthResponse>("/api/auth/me");

        if (!currentUser.roles.includes("Writer")) {
          router.replace(
            currentUser.roles.includes("Admin") ? "/admin" : "/login",
          );
          return;
        }

        const data = await apiRequest<ArticlePaginationResponse>(
          "/api/articles?pageNumber=1&pageSize=20",
        );

        if (active) {
          setUser(currentUser);
          setArticles(data.articles);
          setLoading(false);
        }
      } catch {
        if (active) {
          router.replace("/login");
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router]);

  const deleteArticle = (articleId: number, articleTitle: string) => {
    showModal(
      "confirm",
      "Delete article?",
      `Are you sure you want to permanently delete "${articleTitle}"? This action cannot be undone.`,
      () => {
        void (async () => {
          setDeleting(true);

          try {
            await apiRequest<void>(`/api/articles/${articleId}`, {
              method: "DELETE",
            });

            setArticles((currentArticles) =>
              currentArticles.filter((article) => article.id !== articleId),
            );

            showModal(
              "success",
              "Article deleted",
              "The article has been deleted successfully.",
            );
          } catch (err) {
            showModal(
              "error",
              "Deletion failed",
              err instanceof Error
                ? err.message
                : "Unable to delete this article.",
            );
          } finally {
            setDeleting(false);
          }
        })();
      },
    );
  };

  const handleLogout = async () => {
    try {
      await apiRequest<void>("/api/auth/logout", {
        method: "POST",
      });

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Unable to log out. Please try again.");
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

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F5F3EE]">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
          <p className="mt-4 text-sm text-[#697582]">
            Preparing your newsroom...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#F5F3EE]">
      {/* Top navigation */}
      <header className="border-b border-[#DED9CF] bg-[#FFFEFB]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-5 lg:px-10">
          <Link href="/dashboard" className="block">
            <span className="font-serif text-2xl font-bold tracking-[0.12em] text-[#172536]">
              THE BOND
            </span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
              Writer Workspace
            </span>
          </Link>

          <div className="flex items-center gap-4 sm:gap-6">
            <NotificationPanel />

            <div className="hidden border-l border-[#DED9CF] pl-5 sm:block">
              <p className="text-xs text-[#697582]">Signed in as</p>
              <p className="mt-1 max-w-[180px] truncate text-sm font-semibold text-[#172536]">
                {user?.fullName}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-[#DED9CF] px-4 py-2.5 text-sm font-semibold text-[#172536] transition hover:border-[#B58B45] hover:text-[#B58B45]"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-6 py-10 lg:px-10 lg:py-14">
        {/* Welcome section */}
        <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B58B45]">
              Your newsroom
            </p>

            <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-5xl">
              Welcome back, {user?.fullName}.
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#697582]">
              Manage your stories, monitor their progress and keep your
              newsroom moving.
            </p>

            <p className="mt-2 text-sm font-medium text-[#172536]">
              {user?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/dashboard/articles/new")}
            className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#172536] px-6 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263B52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58B45]"
          >
            <span className="text-lg" aria-hidden="true">+</span>
            Create New Article
          </button>
        </section>

        {error && (
          <div
            role="alert"
            className="mt-8 flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
          >
            {error}
            <button
              type="button"
              onClick={() => setError("")}
              className="font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Overview */}
        <section className="mt-12">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58B45]">
              Overview
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#172536]">
              Your publication activity
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#697582]">
                  Total Articles
                </p>
                <span className="text-xl text-[#B58B45]">▤</span>
              </div>
              <p className="mt-5 font-serif text-4xl font-bold text-[#172536]">
                {articles.length}
              </p>
              <p className="mt-2 text-xs text-[#9A9B98]">
                Articles in your workspace
              </p>
            </div>

            <div className="rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#697582]">
                  Drafts
                </p>
                <span className="text-xl text-[#697582]">✎</span>
              </div>
              <p className="mt-5 font-serif text-4xl font-bold text-[#172536]">
                {draftCount}
              </p>
              <p className="mt-2 text-xs text-[#9A9B98]">
                Work saved as drafts
              </p>
            </div>

            <div className="rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#697582]">
                  Published
                </p>
                <span className="text-xl text-green-700">✓</span>
              </div>
              <p className="mt-5 font-serif text-4xl font-bold text-green-700">
                {publishedCount}
              </p>
              <p className="mt-2 text-xs text-[#9A9B98]">
                Articles available to readers
              </p>
            </div>

            <div className="rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#697582]">
                  Rejected
                </p>
                <span className="text-xl text-red-600">!</span>
              </div>
              <p className="mt-5 font-serif text-4xl font-bold text-red-600">
                {rejectedCount}
              </p>
              <p className="mt-2 text-xs text-[#9A9B98]">
                Articles requiring attention
              </p>
            </div>
          </div>
        </section>

        {/* Articles */}
        {/* Writer message inbox */}
        <WriterMessageInbox articles={articles} />
        <section className="mt-14">
          <div className="flex flex-col justify-between gap-4 border-b border-[#DED9CF] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                Content management
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#172536] sm:text-3xl">
                Your Articles
              </h2>
              <p className="mt-2 text-sm text-[#697582]">
                Review and manage your submitted and published work.
              </p>
            </div>

            <span className="text-sm font-medium text-[#697582]">
              {articles.length} {articles.length === 1 ? "article" : "articles"}
            </span>
          </div>

          {articles.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[#CFC8BC] bg-[#FFFEFB] px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F3EE] font-serif text-2xl text-[#B58B45]">
                +
              </div>

              <h3 className="mt-5 font-serif text-2xl font-bold text-[#172536]">
                Your newsroom starts here.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#697582]">
                You haven't created any articles yet. Start writing your first
                story and it will appear here.
              </p>

              <button
                type="button"
                onClick={() => router.push("/dashboard/articles/new")}
                className="mt-7 rounded-lg bg-[#172536] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263B52]"
              >
                Create your first article
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="group flex flex-col rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-6 transition hover:border-[#B58B45]/60 hover:shadow-md sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B58B45]">
                        {article.category}
                      </p>

                      <h3 className="mt-3 font-serif text-xl font-bold leading-snug text-[#172536] transition group-hover:text-[#B58B45]">
                        {article.title}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${getStatusStyle(article.status)}`}
                    >
                      {article.status}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-7 text-[#697582]">
                    {article.summary || article.content}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE6DE] pt-4">
                    <span className="text-xs text-[#9A9B98]">
                      Created {formatDate(article.createdAt)}
                    </span>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/dashboard/articles/${article.id}/edit`,
                          )
                        }
                        className="rounded-lg border border-[#DED9CF] px-4 py-2 text-xs font-semibold text-[#172536] transition hover:border-[#B58B45] hover:text-[#B58B45]"
                      >
                        Edit article
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteArticle(article.id, article.title)
                        }
                        className="rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Editorial reminder */}
        <section className="mt-14 rounded-xl bg-[#172536] p-7 text-white sm:p-9">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D5B77F]">
                The BOND Editorial
              </p>
              <h2 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
                Every story deserves to be told well.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/60">
                Keep your reporting thoughtful, your facts accurate and your
                stories meaningful.
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#D5B77F] transition hover:text-white"
            >
              Visit publication
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </div>

      {/* Modal */}
      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172536]/65 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="w-full max-w-md rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] p-7 shadow-2xl sm:p-8"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
              {modal.type === "confirm" ? "Confirmation required" : "Workspace"}
            </p>

            <h2
              id="modal-title"
              className="mt-3 font-serif text-2xl font-bold text-[#172536]"
            >
              {modal.title}
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#697582]">
              {modal.message}
            </p>

            <div className="mt-8 flex justify-end gap-3">
              {modal.type === "confirm" ? (
                <>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={closeModal}
                    className="rounded-lg border border-[#DED9CF] px-5 py-3 text-sm font-semibold text-[#172536] transition hover:bg-[#F5F3EE] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => {
                      modal.onConfirm?.();
                      closeModal();
                    }}
                    className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deleting ? "Deleting..." : "Delete article"}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg bg-[#172536] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263B52]"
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
