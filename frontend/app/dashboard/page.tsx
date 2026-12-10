"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { Article, ArticlePaginationResponse } from "@/types/article";
import NotificationPanel from "@/app/components/NotificationPanel";

interface AuthResponse {
  id: string;
  email: string;
  roles: string[];
}

type ModalType = "success" | "error" | "confirm";

export default function WriterDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<AuthResponse | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modal, setModal] = useState<{
    isOpen: boolean;
    type: ModalType;
    title: string;
    message: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    type: "confirm",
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

        // if (!currentUser.roles.includes("Writer")) {
        //   if (currentUser.roles.includes("Admin")) {
        //     router.replace("/admin");
        //     return;
        //   }

        //   router.replace("/login");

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
        router.replace("/login");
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
      `Are you sure you want to delete "${articleTitle}"? This action cannot be undone.`,
      () => {
        void (async () => {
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
              err instanceof Error ? err.message : "Unable to delete article.",
            );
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
      <main className="min-h-dvh bg-[#F5F3EE] flex items-center justify-center">
        <p className="text-[#172536]/60">Loading your workspace...</p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#F5F3EE] px-6 py-10 md:px-12">
      <header className="max-w-6xl mx-auto flex items-center justify-between border-b border-[#172536]/10 pb-6">
        <div>
          <p className="text-sm font-semibold tracking-[0.3em] text-[#B58B45]">
            THE BOND
          </p>
          <p className="text-xs text-[#172536]/50 mt-1">Writer Workspace</p>
        </div>

        <button
          onClick={handleLogout}
          className="text-sm font-medium text-[#172536] hover:text-[#B58B45]"
        >
          Sign out
        </button>
        <header className="flex items-center justify-between">
          <h1>Writer Dashboard</h1>

          <div className="flex items-center gap-4">
            <NotificationPanel />
            {/* Existing profile/logout controls */}
          </div>
        </header>
      </header>

      <section className="max-w-6xl mx-auto mt-12">
        <div className="mb-10">
          <p className="text-sm text-[#172536]/50">Writer Dashboard</p>

          <h1 className="text-3xl md:text-4xl font-serif text-[#172536] mt-2">
            Welcome back{user ? `, ${user.email}` : ""}
          </h1>

          <p className="text-sm text-[#172536]/60 mt-3">
            Manage your articles and track their publication progress.
          </p>
        </div>

        {error && (
          <p className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
          <div className="bg-white rounded-xl p-6 border border-[#172536]/10">
            <p className="text-sm text-[#172536]/50">Total Articles</p>
            <h2 className="text-3xl font-serif text-[#172536] mt-3">
              {articles.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl p-6 border border-[#172536]/10">
            <p className="text-sm text-[#172536]/50">Published</p>
            <h2 className="text-3xl font-serif text-green-700 mt-3">
              {publishedCount}
            </h2>
          </div>

          <div className="bg-white rounded-xl p-6 border border-[#172536]/10">
            <p className="text-sm text-[#172536]/50">Awaiting Review</p>
            <h2 className="text-3xl font-serif text-[#B58B45] mt-3">
              {draftCount}
            </h2>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-serif text-[#172536]">Your Articles</h2>
            <p className="text-sm text-[#172536]/50 mt-1">
              Your submitted and published work.
            </p>
          </div>

          <button
            onClick={() => router.push("/dashboard/articles/new")}
            className="bg-[#172536] text-white rounded-lg px-5 py-3 text-sm hover:bg-[#24394F]"
          >
            Create Article
          </button>
        </div>

        {articles.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#172536]/10 p-12 text-center">
            <h3 className="font-serif text-xl text-[#172536]">
              No articles yet
            </h3>
            <p className="text-sm text-[#172536]/50 mt-2">
              Your articles will appear here once you create them.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {articles.map((article) => (
              <div
                key={article.id}
                className="bg-white rounded-xl border border-[#172536]/10 p-6"
              >
                <div className="flex justify-between items-start gap-4">
                  <h3 className="font-serif text-lg text-[#172536]">
                    {article.title}
                  </h3>

                  <span className="text-xs rounded-full px-3 py-1 bg-[#F5F3EE] text-[#172536] whitespace-nowrap">
                    {article.status}
                  </span>
                </div>

                <p className="text-sm text-[#172536]/60 mt-3 line-clamp-2">
                  {article.summary || article.content}
                </p>

                <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#172536]/10">
                  <span className="text-xs text-[#172536]/40">
                    {article.category}
                  </span>

                  <span className="text-xs text-[#172536]/40">
                    {new Date(article.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <button
                  onClick={() =>
                    router.push(`/dashboard/articles/${article.id}/edit`)
                  }
                  className="mt-3 inline-flex items-center gap-2 rounded-md border border-[#B58B45]/40 px-3 py-1.5 text-xs font-semibold text-[#172536] transition-all duration-200 hover:border-[##000000] hover:bg-[#000000] hover:text-white"
                >
                  {/* <icon name="pencil" /> */}
                  Edit Article
                </button>

                <button
                  onClick={() => deleteArticle(article.id, article.title)}
                  className="mt-2 inline-flex items-center gap-2 rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-600 hover:text-white"
                >
                  {/* <icon name="trash-2" /> */}
                  Delete Article
                </button>
              </div>
            ))}
          </div>
        )}

        {rejectedCount > 0 && (
          <p className="text-sm text-red-600 mt-6">
            You have {rejectedCount} rejected article(s).
          </p>
        )}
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
                    className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white"
                  >
                    Confirm deletion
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
