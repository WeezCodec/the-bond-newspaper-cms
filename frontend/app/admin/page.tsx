"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { Article, ArticlePaginationResponse } from "@/types/article";
import Link from "next/link";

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
  const [notice, setNotice] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);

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
    setNotice("");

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
      <main className="min-h-dvh bg-[#F5F3EE] flex items-center justify-center">
        <p className="text-[#172536]/60">Loading admin workspace...</p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#F5F3EE] text-[#172536]">
      <header className="border-b border-[#172536]/10 px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-tight">
              THE BOND
            </h1>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#172536]/50">
              Administration
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-[#172536]/20 px-4 py-2 text-sm font-medium transition hover:bg-[#172536] hover:text-white"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10 md:px-10">
        <div className="mb-8">
          <p className="text-sm text-[#172536]/50">Admin workspace</p>
          <h2 className="mt-2 font-serif text-3xl font-bold">
            Article Management
          </h2>
          <p className="mt-2 text-sm text-[#172536]/60">
            Manage submissions and oversee published content.
          </p>
          <p className="mt-4 text-sm text-[#172536]/70">
            Signed in as: <span className="font-semibold">{user?.email}</span>
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {notice}
          </div>
        )}

        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total articles", value: articles.length },
            { label: "Awaiting review", value: draftCount },
            { label: "Published", value: publishedCount },
            { label: "Rejected", value: rejectedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#172536]/10 bg-white p-5"
            >
              <p className="text-sm text-[#172536]/55">{stat.label}</p>
              <p className="mt-3 text-3xl font-semibold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-[#172536]/10 bg-white">
          <div className="border-b border-[#172536]/10 px-6 py-5">
            <h3 className="font-serif text-xl font-bold">All Articles</h3>
            <p className="mt-1 text-sm text-[#172536]/50">
              Review and manage article submissions.
            </p>
          </div>

          {articles.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#172536]/50">
              No articles found.
            </div>
          ) : (
            <div className="divide-y divide-[#172536]/10">
              {articles.map((article) => {
                const status = article.status.toLowerCase();

                return (
                  <article
                    key={article.id}
                    className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <Link
                      href={`/admin/review?id=${article.id}`}
                      className="min-w-0 flex-1 block cursor-pointer group"
                    >
                      <h4 className="font-semibold group-hover:text-[#B58B45] transition-colors">
                        {article.title}
                      </h4>

                      <p className="mt-1 text-sm text-[#172536]/55">
                        {article.author} · {article.category}
                      </p>

                      <span
                        className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          status === "published"
                            ? "bg-green-100 text-green-700"
                            : status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {status}
                      </span>
                    </Link>

                    <div className="flex flex-wrap gap-2">
                      {status !== "published" && (
                        <button
                          onClick={() =>
                            updateArticleStatus(
                              article.id,
                              "publish",
                              article.title,
                            )
                          }
                          disabled={processingId === article.id}
                          className="rounded-lg bg-[#172536] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#263d55] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {processingId === article.id
                            ? "Processing..."
                            : "Publish"}
                        </button>
                      )}

                      {status !== "published" && status !== "rejected" &&(
                        <button
                          onClick={() =>
                            updateArticleStatus(
                              article.id,
                              "reject",
                              article.title,
                            )
                          }
                          disabled={processingId === article.id}
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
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
        </div>
      </section>

      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172536]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#F5F3EE] p-7 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
              {modal.type === "confirm" ? "Confirmation" : modal.type}
            </p>

            <h2 className="mt-3 font-serif text-2xl font-bold">
              {modal.title}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#172536]/70">
              {modal.message}
            </p>

            <div className="mt-7 flex justify-end gap-3">
              {modal.type === "confirm" ? (
                <>
                  <button
                    onClick={closeModal}
                    className="rounded-lg border border-[#172536]/20 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={() => {
                      modal.onConfirm?.();
                      closeModal();
                    }}
                    className="rounded-lg bg-[#172536] px-5 py-2 text-sm font-medium text-white"
                  >
                    Confirm
                  </button>
                </>
              ) : (
                <button
                  onClick={closeModal}
                  className="rounded-lg bg-[#172536] px-5 py-2 text-sm font-medium text-white"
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
