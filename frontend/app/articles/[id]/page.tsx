
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import PublicLayout from "../../components/layout/PublicLayout";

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

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ArticleReaderContent() {
  const params = useParams<{ id: string }>();

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const apiBaseUrl = "/backend-api";

  useEffect(() => {
    async function loadArticle() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest<Article>(
          `/api/articles/${params.id}`,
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

    if (params.id) {
      loadArticle();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#F5F3EE] px-6 py-16">
        <div className="mx-auto max-w-4xl animate-pulse">
          <div className="h-4 w-28 rounded bg-[#DED9CF]" />
          <div className="mt-7 h-12 max-w-3xl rounded bg-[#DED9CF]" />
          <div className="mt-4 h-12 max-w-2xl rounded bg-[#DED9CF]" />
          <div className="mt-8 h-4 w-48 rounded bg-[#DED9CF]" />
          <div className="mt-12 h-80 rounded-2xl bg-[#DED9CF]" />
          <div className="mt-12 space-y-4">
            <div className="h-4 rounded bg-[#DED9CF]" />
            <div className="h-4 rounded bg-[#DED9CF]" />
            <div className="h-4 w-4/5 rounded bg-[#DED9CF]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#F5F3EE] px-6 text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B58B45]">
          The BOND
        </span>

        <h1 className="mt-5 font-serif text-3xl font-bold text-[#172536] md:text-4xl">
          Article unavailable
        </h1>

        <p className="mt-4 max-w-md text-sm leading-7 text-[#697582]">
          {error || "This article could not be found or is no longer available."}
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#172536] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263B52]"
        >
          <span aria-hidden="true">←</span>
          Return to homepage
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3EE]">
      {/* Article breadcrumb */}
      <div className="border-b border-[#DED9CF] bg-[#FFFEFB]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#697582] transition hover:text-[#B58B45]"
          >
            <span aria-hidden="true">←</span>
            Back to stories
          </Link>

          <span className="hidden text-xs font-semibold uppercase tracking-[0.2em] text-[#B58B45] sm:block">
            The BOND / Article
          </span>
        </div>
      </div>

      <main>
        {/* Article heading */}
        <header className="mx-auto max-w-5xl px-6 pb-10 pt-14 md:pb-14 md:pt-20">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[#172536] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              {article.category}
            </span>

            <span className="text-xs font-medium uppercase tracking-[0.15em] text-[#697582]">
              The BOND Editorial
            </span>
          </div>

          <h1 className="mt-7 max-w-4xl font-serif text-4xl font-bold leading-[1.12] tracking-tight text-[#172536] sm:text-5xl md:text-6xl lg:text-7xl">
            {article.title}
          </h1>

          {article.summary && (
            <p className="mt-7 max-w-3xl border-l-[3px] border-[#B58B45] pl-5 text-lg leading-8 text-[#697582] md:text-xl md:leading-9">
              {article.summary}
            </p>
          )}

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 border-y border-[#DED9CF] py-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#697582]">
                Written by
              </p>
              <p className="mt-1 text-sm font-semibold text-[#172536]">
                {article.author}
              </p>
            </div>

            <div className="h-8 w-px bg-[#DED9CF]" />

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#697582]">
                Published
              </p>
              <time
                dateTime={article.createdAt}
                className="mt-1 block text-sm font-semibold text-[#172536]"
              >
                {formatDate(article.createdAt)}
              </time>
            </div>
          </div>
        </header>

        {/* Cover image */}
        {article.coverImagePath && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <figure className="overflow-hidden rounded-xl bg-[#DED9CF]">
              <img
                src={`${apiBaseUrl}/api/articles/${article.id}/cover-image`}
                alt={article.title}
                className="max-h-[680px] min-h-[240px] w-full object-cover"
              />
              <figcaption className="border-b border-x border-[#DED9CF] bg-[#FFFEFB] px-5 py-3 text-xs text-[#697582]">
                Image accompanying this report.
              </figcaption>
            </figure>
          </div>
        )}

        {/* Article body */}
        <section className="mx-auto max-w-7xl px-6 py-14 md:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-20">
            <div className="min-w-0">
              <div className="mb-8 flex items-center gap-3">
                <span className="h-px w-10 bg-[#B58B45]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                  The Full Story
                </span>
              </div>

              <div className="whitespace-pre-wrap break-words font-serif text-lg leading-[2] text-[#263442] md:text-xl md:leading-[2.05]">
                {article.content}
              </div>

              {/* Attached document */}
              {article.documentPath && (
                <section className="mt-16 border-t border-[#DED9CF] pt-10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                    Additional Resource
                  </p>

                  <div className="mt-5 flex flex-col gap-5 rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#F5F3EE] text-[#B58B45]">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          className="h-6 w-6"
                          aria-hidden="true"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <path d="M14 2v6h6M8 13h8M8 17h8" />
                        </svg>
                      </div>

                      <div className="min-w-0">
                        <h2 className="font-serif text-xl font-bold text-[#172536]">
                          Attached Document
                        </h2>

                        <p className="mt-1 break-all text-sm text-[#697582]">
                          {article.documentFileName || "Article attachment"}
                        </p>

                        <p className="mt-2 text-xs text-[#697582]">
                          Supporting material for this article.
                        </p>
                      </div>
                    </div>

                    <a
                      href={`${apiBaseUrl}/api/articles/${article.id}/document`}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#172536] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263B52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58B45]"
                    >
                      Download document
                      <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </section>
              )}
            </div>

            {/* Article sidebar */}
            <aside className="lg:sticky lg:top-8 lg:self-start">
              <div className="border-t-2 border-[#172536] bg-[#FFFEFB] p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B58B45]">
                  About this story
                </p>

                <h2 className="mt-4 font-serif text-2xl font-bold leading-tight text-[#172536]">
                  Journalism that matters.
                </h2>

                <p className="mt-4 text-sm leading-7 text-[#697582]">
                  Stay informed with stories, perspectives and reporting from
                  The BOND.
                </p>

                <div className="mt-6 border-t border-[#DED9CF] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#697582]">
                    Category
                  </p>
                  <p className="mt-2 font-medium text-[#172536]">
                    {article.category}
                  </p>
                </div>

                <Link
                  href="/"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#B58B45] transition hover:text-[#967033]"
                >
                  Explore more stories
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function ArticleReaderPage() {
  return (
    <PublicLayout>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F3EE]">
            <p className="text-sm font-medium text-[#172536]">
              Loading article...
            </p>
          </div>
        }
      >
        <ArticleReaderContent />
      </Suspense>
    </PublicLayout>
  );
}
