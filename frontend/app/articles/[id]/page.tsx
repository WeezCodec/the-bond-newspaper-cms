"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

interface Article {
  id: number;
  title: string;
  content: string;
  summary: string | null;
  author: string;
  category: string;
  status: string;
  createdAt: string;
  updatedAt: string | null;
  coverImagePath: string | null;
  coverImageContentType: string | null;
  documentPath: string | null;
  documentFileName: string | null;
  documentContentType: string | null;
}

function ArticleReaderContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const apiBaseUrl = "/backend-api";

  useEffect(() => {
    async function loadArticle() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest<Article>(`/api/articles/${params.id}`);

        setArticle(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load this article.",
        );
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadArticle();
    }
  }, [params.id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F5F3EE] flex items-center justify-center">
        <p className="text-[#172536]">Loading article...</p>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="min-h-screen bg-[#F5F3EE] flex flex-col items-center justify-center px-6">
        <h1 className="text-3xl font-serif text-[#172536]">
          Article unavailable
        </h1>
        <p className="mt-3 text-gray-600">
          {error || "This article could not be found."}
        </p>
        <Link href="/" className="mt-6 text-[#B58B45] underline">
          Return to homepage
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F3EE]">
      {/* Header */}
      <header className="border-b border-gray-200 px-6 py-5">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-serif font-bold text-[#172536]"
          >
            THE BOND
          </Link>

          <button
            onClick={() => router.push("/")}
            className="text-sm text-[#172536] hover:text-[#B58B45]"
          >
            Back to homepage
          </button>
        </div>
      </header>

      {/* Article */}
      <article className="mx-auto max-w-4xl px-6 py-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#B58B45]">
          {article.category}
        </p>

        <h1 className="mt-4 text-4xl md:text-6xl font-serif font-bold leading-tight text-[#172536]">
          {article.title}
        </h1>

        {article.summary && (
          <p className="mt-6 text-xl leading-relaxed text-gray-600">
            {article.summary}
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3 text-sm text-gray-500">
          <span>By {article.author}</span>
          <span>•</span>
          <time dateTime={article.createdAt}>
            {new Date(article.createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
        </div>

        {/* Cover image */}
        {article.coverImagePath && apiBaseUrl && (
          <div className="mt-10 overflow-hidden rounded-xl">
            <img
              src={`${apiBaseUrl}/api/articles/${article.id}/cover-image`}
              alt={article.title}
              className="w-full max-h-[550px] object-cover"
            />
          </div>
        )}

        {/* Full article content */}
        <div className="mt-12">
          <div className="whitespace-pre-wrap break-words text-lg leading-9 text-[#263442]">
            {article.content}
          </div>
        </div>

        {/* Attached document */}
        {article.documentPath && apiBaseUrl && (
          <section className="mt-14 border-t border-gray-300 pt-8">
            <h2 className="text-2xl font-serif font-bold text-[#172536]">
              Attached Document
            </h2>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5">
              <div>
                <p className="font-medium text-[#172536]">
                  {article.documentFileName || "Article attachment"}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Supporting document
                </p>
              </div>

              <a
                href={`${apiBaseUrl}/api/articles/${article.id}/document`}
                className="rounded-lg bg-[#172536] px-5 py-3 text-sm font-medium text-white hover:bg-[#263b52]"
              >
                Download document
              </a>
            </div>
          </section>
        )}
      </article>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-200 px-6 py-8 text-center text-sm text-gray-500">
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
          <p className="text-[#172536]">Loading article...</p>
        </main>
      }
    >
      <ArticleReaderContent />
    </Suspense>
  );
}
