
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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
  const [articleCreated, setArticleCreated] = useState(false);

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (articleCreated) {
      router.push("/dashboard");
      return;
    }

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

      setArticleCreated(true);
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

      setNotice("Your article has been created and saved as a draft.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        `Your article was created, but an attachment could not be uploaded. Do not submit again, as this could create a duplicate article. ${err instanceof Error ? err.message : ""}`,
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
          <p className="text-sm text-[#697582]">Preparing your newsroom...</p>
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
              Create a new article
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#697582]">
              Bring your story to life. Add your article details, write your
              content and attach the necessary files.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#DED9CF] bg-[#FFFEFB] px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F3EE] text-lg">
              ✎
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#697582]">
                Article status
              </p>
              <p className="mt-0.5 text-sm font-semibold">Saved as Draft</p>
            </div>
          </div>
        </div>

        {/* Progress information */}
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {[
            { number: "01", title: "Write your story", description: "Title and content" },
            { number: "02", title: "Add details", description: "Author and category" },
            { number: "03", title: "Attach files", description: "Image and document" },
          ].map((step) => (
            <div
              key={step.number}
              className="flex items-center gap-3 rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-4"
            >
              <span className="font-serif text-xl font-bold text-[#B58B45]">
                {step.number}
              </span>
              <div>
                <p className="text-sm font-semibold">{step.title}</p>
                <p className="mt-0.5 text-xs text-[#697582]">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="font-bold">!</span>
            <p>{error}</p>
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

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]"
        >
          {/* Main writing area */}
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
                  Start with a compelling headline and develop your story.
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
                    disabled={articleCreated}
                    placeholder="Write a compelling headline..."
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
                    disabled={articleCreated}
                    placeholder="Give readers a short introduction to your story..."
                    className="w-full resize-y rounded-xl border border-[#DED9CF] bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#9AA2AA] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10 disabled:opacity-60"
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
                    disabled={articleCreated}
                    placeholder="Begin writing your article here...

Develop your story with clear paragraphs, supporting details and relevant information."
                    className="w-full resize-y rounded-xl border border-[#DED9CF] bg-white px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[#9AA2AA] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/10 disabled:opacity-60"
                  />

                  <p className="mt-2 text-xs leading-5 text-[#697582]">
                    Tip: Use clear paragraphs and structure your story so it is
                    easy for readers to follow.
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
                <p className="mt-1 text-sm text-[#697582]">
                  Help readers identify the author and subject of your story.
                </p>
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
                    disabled={articleCreated}
                    placeholder="Author's display name"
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
                    disabled={articleCreated}
                    placeholder="e.g. Politics, Technology"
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
                  Article attachments
                </h2>
                <p className="mt-1 text-sm leading-5 text-[#697582]">
                  Add supporting files to accompany your article.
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

                  <label
                    htmlFor="cover"
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition ${coverImage
                        ? "border-[#B58B45] bg-[#B58B45]/5"
                        : "border-[#DED9CF] bg-[#F5F3EE]/60 hover:border-[#B58B45] hover:bg-[#B58B45]/5"
                      }`}
                  >
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#B58B45] shadow-sm">
                      <span aria-hidden="true">▧</span>
                    </span>
                    <span className="text-sm font-semibold">
                      {coverImage ? "Change cover image" : "Choose an image"}
                    </span>
                    <span className="mt-1 text-xs text-[#697582]">
                      JPG or PNG
                    </span>
                    <input
                      id="cover"
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      disabled={articleCreated}
                      onChange={(event) =>
                        setCoverImage(event.target.files?.[0] ?? null)
                      }
                      className="sr-only"
                    />
                  </label>

                  {coverImage && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-[#F5F3EE] p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {coverImage.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#697582]">
                          {formatFileSize(coverImage.size)}
                        </p>
                      </div>
                      {!articleCreated && (
                        <button
                          type="button"
                          onClick={() => setCoverImage(null)}
                          className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      )}
                    </div>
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

                  <label
                    htmlFor="document"
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition ${document
                        ? "border-[#B58B45] bg-[#B58B45]/5"
                        : "border-[#DED9CF] bg-[#F5F3EE]/60 hover:border-[#B58B45] hover:bg-[#B58B45]/5"
                      }`}
                  >
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#B58B45] shadow-sm">
                      <span aria-hidden="true">▤</span>
                    </span>
                    <span className="text-sm font-semibold">
                      {document ? "Change document" : "Choose a document"}
                    </span>
                    <span className="mt-1 text-xs text-[#697582]">
                      PDF, DOC or DOCX
                    </span>
                    <input
                      id="document"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      disabled={articleCreated}
                      onChange={(event) =>
                        setDocument(event.target.files?.[0] ?? null)
                      }
                      className="sr-only"
                    />
                  </label>

                  {document && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-[#F5F3EE] p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {document.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#697582]">
                          {formatFileSize(document.size)}
                        </p>
                      </div>
                      {!articleCreated && (
                        <button
                          type="button"
                          onClick={() => setDocument(null)}
                          className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Publishing information */}
            <section className="rounded-2xl border border-[#DED9CF] bg-[#172536] p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D5B77F]">
                Before you create
              </p>
              <h3 className="mt-3 font-serif text-lg font-bold">
                Your article starts as a draft.
              </h3>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Creating an article saves it to your workspace. It will not be
                publicly visible until it has been reviewed and published.
              </p>
              <div className="mt-5 border-t border-white/15 pt-4">
                <div className="flex items-center gap-2 text-xs text-white/70">
                  <span className="text-[#D5B77F]">✓</span>
                  Your work is submitted for administrative review.
                </div>
              </div>
            </section>

            {/* Actions */}
            <div className="space-y-3">
              {articleCreated ? (
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="w-full rounded-xl bg-[#172536] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#263B52]"
                >
                  Return to dashboard →
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172536] px-5 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263B52] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Creating article...
                    </>
                  ) : (
                    <>Create article <span aria-hidden="true">→</span></>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                disabled={saving}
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
