"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import type { Article } from "@/types/article";

interface AuthResponse {
  id: string;
  email: string;
  roles: string[];
}

export default function NewArticlePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [summary, setSummary] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");

  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        const user = await apiRequest<AuthResponse>("/api/auth/me");

        if (!user.roles.includes("Writer")) {
          router.replace(user.roles.includes("Admin") ? "/admin" : "/login");
          return;
        }

        if (active) setLoading(false);
      } catch {
        router.replace("/login");
      }
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    let createdArticle: Article;

    try {
      createdArticle = await apiRequest<Article>("/api/articles", {
        method: "POST",
        body: JSON.stringify({
          title,
          content,
          summary: summary || null,
          author,
          category,
        }),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create article.",
      );
      setSaving(false);
      return;
    }

    try {
      if (coverImage) {
        const imageData = new FormData();
        imageData.append("image", coverImage);

        await apiRequest(`/api/articles/${createdArticle.id}/cover-image`, {
          method: "POST",
          body: imageData,
        });
      }

      if (document) {
        const documentData = new FormData();
        documentData.append("document", document);

        await apiRequest(`/api/articles/${createdArticle.id}/document`, {
          method: "POST",
          body: documentData,
        });
      }

      setTitle("");
      setContent("");
      setSummary("");
      setAuthor("");
      setCategory("");
      setCoverImage(null);
      setDocument(null);
      formRef.current?.reset();

      setNotice("Article created successfully. It has been saved as a draft.");

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        `Article #${createdArticle.id} was created, but an attachment could not be uploaded. Do not submit the form again. ${err instanceof Error ? err.message : ""}`,
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center bg-[#F5F3EE]">
        <p className="text-[#172536]/60">Preparing article editor...</p>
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
          <h1 className="mt-3 font-serif text-3xl font-bold">
            Create a new article
          </h1>
          <p className="mt-2 text-sm text-[#172536]/60">
            Write and submit your article for administrative review.
          </p>
        </header>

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

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#172536]/10 bg-white p-6 shadow-sm md:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="title">
              Article title
            </label>
            <input
              id="title"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
              placeholder="Enter your article title"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="summary">
              Summary
            </label>
            <textarea
              id="summary"
              rows={3}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
              placeholder="A short introduction to your article"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="content">
              Article content
            </label>
            <textarea
              id="content"
              required
              rows={12}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
              placeholder="Write your article here..."
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label
                className="mb-2 block text-sm font-medium"
                htmlFor="author"
              >
                Author name
              </label>
              <input
                id="author"
                required
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
                placeholder="Author's display name"
              />
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-medium"
                htmlFor="category"
              >
                Category
              </label>
              <input
                id="category"
                required
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-[#172536]/15 px-4 py-3 outline-none focus:border-[#B58B45]"
                placeholder="e.g. Politics, Technology"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="cover">
              Cover image (optional)
            </label>
            <input
              id="cover"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={(event) =>
                setCoverImage(event.target.files?.[0] ?? null)
              }
              className="block w-full text-sm"
            />
            {coverImage && (
              <p className="mt-2 text-xs text-[#172536]/55">
                Selected: {coverImage.name}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor="document"
            >
              Article document (optional)
            </label>
            <input
              id="document"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf"
              onChange={(event) => setDocument(event.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
            {document && (
              <p className="mt-2 text-xs text-[#172536]/55">
                Selected: {document.name}
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#172536]/10 pt-6">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              disabled={saving}
              className="rounded-lg border border-[#172536]/20 px-5 py-3 text-sm font-medium"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#172536] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#263d55] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Submitting..." : "Create article"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
