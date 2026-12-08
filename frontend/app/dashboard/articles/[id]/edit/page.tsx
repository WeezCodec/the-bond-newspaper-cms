"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { Article } from "@/types/article";

interface AuthResponse {
  id: string;
  email: string;
  roles: string[];
}

function EditArticleContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const articleId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [summary, setSummary] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");

  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);

  useEffect(() => {
    let active = true;

    async function loadArticle() {
      try {
        const user = await apiRequest<AuthResponse>("/api/auth/me");

        if (!user.roles.includes("Writer")) {
          router.replace(user.roles.includes("Admin") ? "/admin" : "/login");
          return;
        }

        const article = await apiRequest<Article>(`/api/articles/${articleId}`);

        if (!active) return;

        setTitle(article.title);
        setContent(article.content);
        setSummary(article.summary ?? "");
        setAuthor(article.author);
        setCategory(article.category);
        setLoading(false);
      } catch {
        router.replace("/dashboard");
      }
    }

    loadArticle();

    return () => {
      active = false;
    };
  }, [articleId, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setError("");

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

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update article.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center bg-[#F5F3EE]">
        <p className="text-[#172536]/60">Loading article...</p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#F5F3EE] px-6 py-10 text-[#172536] md:px-10">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="mb-8 text-sm text-[#172536]/60 hover:text-[#172536]"
        >
          ← Back to dashboard
        </button>

        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
            Writer workspace
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold">Edit article</h1>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#172536]/10 bg-white p-6 shadow-sm md:p-8"
        >
          <div>
            <label htmlFor="title" className="mb-2 block text-sm font-medium">
              Article title
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
            />
          </div>

          <div>
            <label htmlFor="summary" className="mb-2 block text-sm font-medium">
              Summary
            </label>
            <textarea
              id="summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
            />
          </div>

          <div>
            <label htmlFor="content" className="mb-2 block text-sm font-medium">
              Article content
            </label>
            <textarea
              id="content"
              required
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label
                htmlFor="author"
                className="mb-2 block text-sm font-medium"
              >
                Author name
              </label>
              <input
                id="author"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-medium"
              >
                Category
              </label>
              <input
                id="category"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cover" className="mb-2 block text-sm font-medium">
              Replace cover image (optional)
            </label>
            <input
              id="cover"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={(e) => setCoverImage(e.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
            <p className="mt-1 text-xs text-[#172536]/50">
              Leave empty to keep the existing image.
            </p>
          </div>

          <div>
            <label
              htmlFor="document"
              className="mb-2 block text-sm font-medium"
            >
              Replace article document (optional)
            </label>
            <input
              id="document"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setDocument(e.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
            <p className="mt-1 text-xs text-[#172536]/50">
              Leave empty to keep the existing document.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#172536]/10 pt-6">
            <button
              type="button"
              disabled={saving}
              onClick={() => router.push("/dashboard")}
              className="rounded-lg border border-[#172536]/20 px-5 py-3 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#172536] px-6 py-3 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditArticlePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh flex items-center justify-center bg-[#F5F3EE]">
          <p className="text-[#172536]/60">Loading editor...</p>
        </main>
      }
    >
      <EditArticleContent />
    </Suspense>
  );
}
