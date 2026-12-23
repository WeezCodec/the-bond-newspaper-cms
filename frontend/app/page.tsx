
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Article, ArticlePaginationResponse } from "@/types/article";
import { apiRequest } from "@/lib/api";
import PublicLayout from "./components/layout/PublicLayout";

const categoryImages: Record<string, string> = {
  technology:
    "https://images.unsplash.com/photo-1775519520461-6b6e068d9250?auto=format&fit=crop&w=1400&q=80",
  education:
    "https://images.unsplash.com/photo-1758270705290-62b6294dd044?auto=format&fit=crop&w=1400&q=80",
  politics:
    "https://images.unsplash.com/photo-1768353086314-9ddfb405a057?auto=format&fit=crop&w=1400&q=80",
  entertainment:
    "https://images.unsplash.com/photo-1792345193491-c41b2d440469?auto=format&fit=crop&w=1400&q=80",
  environment:
    "https://images.unsplash.com/photo-1576804793751-3b4dcdd7295c?auto=format&fit=crop&w=1400&q=80",
};

const getFallbackImage = (category: string) =>
  categoryImages[category?.toLowerCase().trim()] || null;

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pagination, setPagination] =
    useState<ArticlePaginationResponse | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);

  const pageSize = 10;
  const apiBaseUrl = "/backend-api";

  const fetchArticles = useCallback(
    async (signal: AbortSignal) => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        pageNumber: String(pageNumber),
        pageSize: String(pageSize),
      });

      if (search.trim()) params.set("search", search.trim());
      if (category.trim()) params.set("category", category.trim());

      try {
        const result = await apiRequest<ArticlePaginationResponse>(
          `/api/articles?${params.toString()}`,
          { credentials: "omit", signal },
        );

        if (signal.aborted) return;

        setArticles(result.articles);
        setPagination(result);
      } catch (err) {
        if (signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load publications.",
        );
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [pageNumber, search, category],
  );

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(
      () => fetchArticles(controller.signal),
      350,
    );

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [fetchArticles, retryCount]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const result = await apiRequest<string[]>(
          "/api/articles/categories",
          {
            credentials: "omit",
            signal: controller.signal,
          },
        );

        if (!controller.signal.aborted) setCategories(result);
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error("Unable to load categories:", err);
        }
      }
    };

    fetchCategories();

    const interval = setInterval(fetchCategories, 60_000);
    window.addEventListener("focus", fetchCategories);

    return () => {
      controller.abort();
      clearInterval(interval);
      window.removeEventListener("focus", fetchCategories);
    };
  }, []);

  const handleRetry = () => setRetryCount((current) => current + 1);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPageNumber(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setPageNumber(1);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setPageNumber(1);
  };

  const featuredArticle = articles[0];
  const latestArticles = articles.slice(1);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  // Prefer uploaded cover images, then use category photography.
  const getArticleImage = (article: Article) => {
    if (article.coverImagePath) {
      return `${apiBaseUrl}/api/articles/${article.id}/cover-image`;
    }

    return getFallbackImage(article.category);
  };

  return (
    <PublicLayout>
      <main className="min-h-screen bg-[#F5F3EE] text-[#172536]">

        {/* Editorial introduction */}
        <section className="border-b border-[#DED9CF]">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="flex items-center gap-3">
                  <span className="h-px w-10 bg-[#B58B45]" />
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A27B3C]">
                    The BOND Journal
                  </p>
                </div>

                <h1 className="mt-5 font-serif text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                  The stories
                  <br />
                  <span className="text-[#A27B3C]">
                    behind the headlines.
                  </span>
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-8 text-[#697582] sm:text-lg">
                  Independent journalism, thoughtful reporting and
                  perspectives that help you understand the world around you.
                </p>
              </div>

              <div className="border-l-2 border-[#B58B45] pl-5 lg:mb-2">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                  Our commitment
                </p>
                <p className="mt-2 max-w-xs font-serif text-xl leading-relaxed text-[#172536]">
                  Informing minds. Connecting perspectives. Telling stories
                  that matter.
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#DED9CF] pt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#697582]">
              <span>News</span>
              <span className="text-[#B58B45]">•</span>
              <span>Perspectives</span>
              <span className="text-[#B58B45]">•</span>
              <span>Analysis</span>
              <span className="text-[#B58B45]">•</span>
              <span>Ideas</span>
            </div>
          </div>
        </section>

        {/* Publications */}
        <section
          id="publications"
          className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10"
        >
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                Explore our coverage
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                The Latest
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-6 text-[#697582] sm:text-right">
              Explore our latest publications and discover stories worth
              your attention.
            </p>
          </div>

          {/* Search and filters */}
          <div className="mb-10 rounded-xl border border-[#DED9CF] bg-[#FFFEFB] p-4 sm:p-6">
            <div className="grid gap-4 md:grid-cols-[1fr_260px_auto] md:items-end">
              <div>
                <label
                  htmlFor="article-search"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#697582]"
                >
                  Search publications
                </label>

                <div className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#92999E]"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m16 16 4 4" />
                  </svg>

                  <input
                    id="article-search"
                    type="search"
                    value={search}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search by title, author or keyword..."
                    className="w-full rounded-lg border border-[#DED9CF] bg-[#F5F3EE] py-3.5 pl-12 pr-4 text-sm text-[#172536] outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="category-filter"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#697582]"
                >
                  Publication category
                </label>

                <select
                  id="category-filter"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full rounded-lg border border-[#DED9CF] bg-[#F5F3EE] px-4 py-3.5 text-sm text-[#172536] outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                >
                  <option value="">All categories</option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item.charAt(0).toUpperCase() + item.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {(search || category) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-[#DED9CF] px-5 py-3.5 text-sm font-semibold text-[#697582] transition hover:border-[#B58B45] hover:text-[#A27B3C]"
                >
                  Clear filters
                </button>
              )}
            </div>

            {categories.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#EAE6DE] pt-4">
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#92999E]">
                  Browse:
                </span>

                <button
                  type="button"
                  onClick={() => handleCategoryChange("")}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${!category
                      ? "bg-[#172536] text-white"
                      : "bg-[#F0EDE6] text-[#697582] hover:bg-[#E6E0D5]"
                    }`}
                >
                  All
                </button>

                {categories.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => handleCategoryChange(item)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${category === item
                        ? "bg-[#172536] text-white"
                        : "bg-[#F0EDE6] text-[#697582] hover:bg-[#E6E0D5]"
                      }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Loading state */}
          {loading && (
            <div className="py-24 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#DED9CF] border-t-[#B58B45]" />
              <p className="mt-5 text-sm text-[#697582]">
                Gathering the latest publications...
              </p>
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
              <p className="font-serif text-2xl font-bold text-[#172536]">
                Something went wrong.
              </p>

              <p className="mt-3 text-sm text-[#697582]">{error}</p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-6 rounded-lg bg-[#172536] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263B52]"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && articles.length === 0 && (
            <div className="rounded-xl border border-[#DED9CF] bg-[#FFFEFB] px-6 py-20 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                No results
              </p>

              <h2 className="mt-3 font-serif text-3xl font-bold">
                No publications found.
              </h2>

              <p className="mt-3 text-sm text-[#697582]">
                Try changing your search or category filter.
              </p>

              {(search || category) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 text-sm font-bold text-[#A27B3C] hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Article content */}
          {!loading && !error && featuredArticle && (
            <>
              {/* Featured story */}
              <section className="animate-[fadeInUp_0.7s_ease-out_both]">
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-px w-8 bg-[#B58B45]" />
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                    Editor's selection
                  </p>
                </div>

                <article className="grid overflow-hidden rounded-2xl border border-[#DED9CF] bg-[#FFFEFB] lg:grid-cols-[1.15fr_0.85fr]">
                  <Link
                    href={`/articles/${featuredArticle.id}`}
                    className="group relative block overflow-hidden bg-[#EAE5DC]"
                  >
                    {getArticleImage(featuredArticle) ? (
                      <img
                        src={getArticleImage(featuredArticle)!}
                        alt={featuredArticle.title}
                        className="aspect-[16/10] h-full min-h-[280px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 lg:aspect-auto"
                      />
                    ) : (
                      <div className="flex aspect-[16/10] min-h-[280px] items-center justify-center lg:aspect-auto">
                        <span className="font-serif text-5xl font-bold text-[#C5BFB3]">
                          THE BOND.
                        </span>
                      </div>
                    )}

                    <span className="absolute left-5 top-5 rounded-sm bg-[#172536] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                      Featured
                    </span>
                  </Link>

                  <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10">
                    <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A27B3C]">
                      <span>{featuredArticle.category}</span>
                      <span className="text-[#C5BFB3]">/</span>
                      <span>Top Story</span>
                    </div>

                    <Link href={`/articles/${featuredArticle.id}`}>
                      <h2 className="mt-5 font-serif text-3xl font-bold leading-tight transition hover:text-[#A27B3C] sm:text-4xl xl:text-5xl">
                        {featuredArticle.title}
                      </h2>
                    </Link>

                    <p className="mt-5 line-clamp-4 text-sm leading-8 text-[#697582] sm:text-base">
                      {featuredArticle.summary ||
                        "Discover the full story and explore the latest developments."}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#EAE6DE] pt-5 text-xs text-[#92999E]">
                      <span className="font-semibold text-[#172536]">
                        By {featuredArticle.author}
                      </span>
                      <span>•</span>
                      <span>{formatDate(featuredArticle.createdAt)}</span>
                    </div>

                    <Link
                      href={`/articles/${featuredArticle.id}`}
                      className="mt-8 inline-flex w-fit items-center gap-3 rounded-sm bg-[#172536] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263B52]"
                    >
                      Read Full Story
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              </section>

              {/* Latest stories */}
              {latestArticles.length > 0 && (
                <section className="mt-16">
                  <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#DED9CF] pb-5 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                        Fresh from the newsroom
                      </p>

                      <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                        Recent Stories
                      </h2>
                    </div>

                    <p className="text-xs text-[#92999E]">
                      Discover more from The BOND
                    </p>
                  </div>

                  <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    {latestArticles.map((article, index) => (
                      <article
                        key={article.id}
                        style={{
                          animationDelay: `${Math.min(index * 100, 500)}ms`,
                        }}
                        className="group flex flex-col animate-[fadeInUp_0.6s_ease-out_both]"
                      >
                        <Link
                          href={`/articles/${article.id}`}
                          className="block overflow-hidden rounded-xl border border-[#DED9CF] bg-[#EAE5DC]"
                        >
                          {getArticleImage(article) ? (
                            <img
                              src={getArticleImage(article)!}
                              alt={article.title}
                              loading="lazy"
                              className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex aspect-[16/10] items-center justify-center">
                              <span className="font-serif text-3xl font-bold text-[#C5BFB3]">
                                THE BOND.
                              </span>
                            </div>
                          )}
                        </Link>

                        <div className="flex flex-1 flex-col pt-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A27B3C]">
                              {article.category}
                            </span>

                            <span className="text-[10px] text-[#92999E]">
                              {formatDate(article.createdAt)}
                            </span>
                          </div>

                          <Link href={`/articles/${article.id}`}>
                            <h3 className="mt-3 font-serif text-2xl font-bold leading-snug transition group-hover:text-[#A27B3C]">
                              {article.title}
                            </h3>
                          </Link>

                          <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#697582]">
                            {article.summary ||
                              "Read the full story for more details."}
                          </p>

                          <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                            <span className="text-xs text-[#92999E]">
                              By {article.author}
                            </span>

                            <Link
                              href={`/articles/${article.id}`}
                              className="text-xs font-bold text-[#A27B3C] transition hover:text-[#172536]"
                            >
                              Read story →
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="mt-16 flex flex-wrap items-center justify-center gap-2 border-t border-[#DED9CF] pt-8">
                  <button
                    type="button"
                    disabled={pageNumber <= 1}
                    onClick={() =>
                      setPageNumber((current) => Math.max(1, current - 1))
                    }
                    className="rounded-lg border border-[#DED9CF] bg-[#FFFEFB] px-5 py-2.5 text-sm font-medium transition hover:border-[#B58B45] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {Array.from(
                    { length: pagination.totalPages },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      aria-current={pageNumber === page ? "page" : undefined}
                      onClick={() => setPageNumber(page)}
                      className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${pageNumber === page
                          ? "bg-[#172536] text-white"
                          : "border border-[#DED9CF] bg-[#FFFEFB] text-[#172536] hover:border-[#B58B45]"
                        }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={pageNumber >= pagination.totalPages}
                    onClick={() =>
                      setPageNumber((current) =>
                        Math.min(pagination.totalPages, current + 1),
                      )
                    }
                    className="rounded-lg border border-[#DED9CF] bg-[#FFFEFB] px-5 py-2.5 text-sm font-medium transition hover:border-[#B58B45] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Closing editorial banner */}
        <section className="border-t border-[#DED9CF] bg-[#ECE8E0]">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                Stay informed
              </p>

              <h2 className="mt-2 font-serif text-3xl font-bold">
                Every story deserves attention.
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-7 text-[#697582]">
                Join The BOND community and stay connected to the stories
                shaping our world.
              </p>
            </div>

            <Link
              href="/register"
              className="inline-flex w-fit items-center justify-center rounded-sm bg-[#172536] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#263B52]"
            >
              Create an account →
            </Link>
          </div>
        </section>
      </main>

      {/* Subtle entrance animation */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </PublicLayout>
  );
}
