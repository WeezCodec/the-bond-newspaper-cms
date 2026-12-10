"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Article, ArticlePaginationResponse } from "@/types/article";
import { apiRequest } from "@/lib/api";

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

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (category.trim()) {
        params.set("category", category.trim());
      }

      try {
        const result = await apiRequest<ArticlePaginationResponse>(
          `/api/articles?${params.toString()}`,
          {
            credentials: "omit",
            signal,
          },
        );

        if (signal.aborted) return;

        setArticles(result.articles);
        setPagination(result);
      } catch (err) {
        if (signal.aborted) return;

        setError(
          err instanceof Error ? err.message : "Unable to load publications.",
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [pageNumber, search, category],
  );

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      fetchArticles(controller.signal);
    }, 350);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [fetchArticles, retryCount]);

  const handleRetry = () => {
    setRetryCount((current) => current + 1);
  };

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

  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const result = await apiRequest<string[]>("/api/articles/categories", {
          credentials: "omit",
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setCategories(result);
        }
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

  return (
    <main className="min-h-screen bg-[#F5F3EE] text-[#172536]">
      {/* Header */}
      <header className="border-b border-[#E7E2D8] bg-[#FBFAF7]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
          <Link href="/" className="font-serif text-3xl font-bold sm:text-4xl">
            THE BOND<span className="text-[#B58B45]">.</span>
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link href="/" className="hover:text-[#B58B45]">
              Home
            </Link>
            <Link href="/login" className="hover:text-[#B58B45]">
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-6 pb-8 pt-12 lg:px-10">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A27B3C]">
          Independent Digital Journal
        </p>

        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-6xl">
              Stories that matter.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#77766F] sm:text-base">
              Discover the latest stories, perspectives and developments shaping
              our world.
            </p>
          </div>

          <p className="text-xs font-semibold uppercase tracking-widest text-[#89877F]">
            News • Perspectives • Ideas
          </p>
        </div>
      </section>

      {/* Publications */}
      <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-10">
        {/* Search and Category Filters */}
        <section className="mb-10">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
            <div>
              <label
                htmlFor="article-search"
                className="mb-2 block text-sm font-medium text-[#172536]"
              >
                Search articles
              </label>

              <input
                id="article-search"
                type="search"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by title, author, or keyword..."
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#B58B45]"
              />
            </div>

            <div>
              <label
                htmlFor="category-filter"
                className="mb-2 block text-sm font-medium text-[#172536]"
              >
                Filter by category
              </label>

              <select
                id="category-filter"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPageNumber(1);
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#B58B45]"
              >
                <option value="">All categories</option>

                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(search || category) && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-sm font-medium text-[#B58B45] hover:underline"
            >
              Clear filters
            </button>
          )}
        </section>

        {/* Loading State */}
        {loading && (
          <div className="py-20 text-center text-[#77766F]">
            Loading publications...
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <p className="text-red-700">{error}</p>

            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 text-sm font-semibold text-[#B58B45] underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && articles.length === 0 && (
          <div className="py-20 text-center">
            <h2 className="font-serif text-3xl font-bold">
              No publications found.
            </h2>
            <p className="mt-3 text-sm text-[#77766F]">
              Try changing your search or category filter.
            </p>
          </div>
        )}

        {/* Articles */}
        {!loading && !error && featuredArticle && (
          <>
            {/* Featured Story */}
            <div className="grid gap-8 border-b border-[#DED9CF] pb-12 lg:grid-cols-2 lg:items-center">
              <Link
                href={`/articles/${featuredArticle.id}`}
                className="group block overflow-hidden rounded-xl bg-[#EAE5DC]"
              >
                {featuredArticle.coverImagePath ? (
                  <img
                    src={`${apiBaseUrl}/api/articles/${featuredArticle.id}/cover-image`}
                    alt={featuredArticle.title}
                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center">
                    <span className="font-serif text-4xl font-bold text-[#C5BFB3]">
                      THE BOND.
                    </span>
                  </div>
                )}
              </Link>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                  Featured Story / {featuredArticle.category}
                </p>

                <Link href={`/articles/${featuredArticle.id}`}>
                  <h2 className="mt-5 font-serif text-4xl font-bold leading-tight transition hover:text-[#A27B3C] sm:text-5xl">
                    {featuredArticle.title}
                  </h2>
                </Link>

                <p className="mt-5 text-base leading-8 text-[#77766F]">
                  {featuredArticle.summary ||
                    "Discover the full story and explore the latest developments."}
                </p>

                <div className="mt-6 flex flex-wrap gap-3 text-xs text-[#89877F]">
                  <span>By {featuredArticle.author}</span>
                  <span>•</span>
                  <span>{formatDate(featuredArticle.createdAt)}</span>
                </div>

                <Link
                  href={`/articles/${featuredArticle.id}`}
                  className="mt-8 inline-flex items-center gap-3 border-b border-[#B58B45] pb-2 text-sm font-bold text-[#172536] transition hover:text-[#B58B45]"
                >
                  Read Full Story <span>→</span>
                </Link>
              </div>
            </div>

            {/* Latest Stories */}
            {latestArticles.length > 0 && (
              <section className="pt-12">
                <div className="mb-8 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                      The Latest
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-bold">
                      Recent Stories
                    </h2>
                  </div>

                  <span className="hidden text-xs text-[#89877F] sm:block">
                    Latest publications
                  </span>
                </div>

                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {latestArticles.map((article) => (
                    <article key={article.id} className="group">
                      <Link
                        href={`/articles/${article.id}`}
                        className="block overflow-hidden rounded-xl bg-[#EAE5DC]"
                      >
                        {article.coverImagePath ? (
                          <img
                            src={`${apiBaseUrl}/api/articles/${article.id}/cover-image`}
                            alt={article.title}
                            loading="lazy"
                            className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex aspect-[16/10] items-center justify-center">
                            <span className="font-serif text-2xl font-bold text-[#C5BFB3]">
                              THE BOND.
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="pt-5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A27B3C]">
                          {article.category}
                        </p>

                        <Link href={`/articles/${article.id}`}>
                          <h3 className="mt-3 font-serif text-2xl font-bold leading-snug transition group-hover:text-[#A27B3C]">
                            {article.title}
                          </h3>
                        </Link>

                        <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#77766F]">
                          {article.summary ||
                            "Read the full story for more details."}
                        </p>

                        <p className="mt-4 text-xs text-[#89877F]">
                          By {article.author} • {formatDate(article.createdAt)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Pagination */}
        {!loading && !error && pagination && pagination.totalPages > 1 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={pageNumber <= 1}
              onClick={() =>
                setPageNumber((current) => Math.max(1, current - 1))
              }
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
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
                className={`rounded-lg px-4 py-2 text-sm ${
                  pageNumber === page
                    ? "bg-[#172536] text-white"
                    : "border border-gray-300 text-[#172536] hover:bg-gray-100"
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
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E7E2D8] bg-[#FBFAF7]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p className="font-serif text-xl font-bold">
            THE BOND<span className="text-[#B58B45]">.</span>
          </p>

          <p className="text-xs text-[#89877F]">
            An independent digital journal. Stories that matter.
          </p>
        </div>
      </footer>
    </main>
  );
}
