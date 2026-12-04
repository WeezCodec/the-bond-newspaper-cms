"use client";

type ModalType = "success" | "error" | "warning" | "info" | "confirm";

import { useEffect, useRef, useState } from "react";
import { Article } from "@/types/article";
import { apiRequest } from "@/lib/api";
import { ArticlePaginationResponse } from "@/types/article";
import { initCustomTraceSubscriber } from "next/dist/build/swc/generated-native";

export default function Home() {
  const showModal = (
    type: ModalType,
    title: string,
    message: string,
    onConfirm?: () => void,
  ) => {
    setModal({
      isOpen: true,
      type,
      title,
      message,
      onConfirm,
    });
  };

  const closeModal = () => {
    setModal((current) => ({
      ...current,
      isOpen: false,
      onConfirm: undefined,
    }));
  };

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    pageNumber: 1,
    totalPages: 0,
    totalCount: 0,
  });
  const [editArticleId, setEditArticleId] = useState<number | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    summary: "",
    author: "",
    category: "",
    status: "draft",
  });
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [articleDocument, setArticleDocument] = useState<File | null>(null);
  const coverImageRef = useRef<HTMLInputElement>(null);
  const documentRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const data = await apiRequest<ArticlePaginationResponse>(
          "/api/articles?pageNumber=1&pageSize=6",
        );

        setArticles(data.articles);
        setPagination({
          pageNumber: data.pageNumber,
          totalPages: data.totalPages,
          totalCount: data.totalCount,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load articles",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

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

            setPagination((current) => ({
              ...current,
              totalCount: Math.max(0, current.totalCount - 1),
            }));

            showModal(
              "success",
              "Article deleted",
              "The article has been deleted successfully.",
            );
          } catch (error) {
            showModal(
              "error",
              "Deletion failed",
              error instanceof Error
                ? error.message
                : "Unable to delete article.",
            );
          }
        })();
      },
    );
  };
  const editArticle = async (articleId: number) => {
    try {
      const article = await apiRequest<Article>(`/api/articles/${articleId}`);

      setFormData({
        title: article.title,
        content: article.content,
        summary: article.summary ?? "",
        author: article.author,
        category: article.category.toLowerCase(),
        status: article.status.toLowerCase(),
      });

      setEditArticleId(article.id);
      setIsFormVisible(true);
    } catch (error) {
      showModal(
        "error",
        "Unable to load article",
        error instanceof Error ? error.message : "Unable to retrieve article.",
      );
    }
  };

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (editArticleId === null) return;

    try {
      await apiRequest<void>(`/api/articles/${editArticleId}`, {
        method: "PUT",
        body: JSON.stringify(formData),
      });

      setArticles((currentArticles) =>
        currentArticles.map((article) =>
          article.id === editArticleId ? { ...article, ...formData } : article,
        ),
      );
      setIsFormVisible(false);
      setEditArticleId(null);

      setFormData({
        title: "",
        content: "",
        summary: "",
        author: "",
        category: "",
        status: "draft",
      });

      showModal(
        "success",
        "Article updated",
        "Your changes have been saved successfully.",
      );
    } catch (error) {
      showModal(
        "error",
        "Update failed",
        error instanceof Error ? error.message : "Unable to update article",
      );
    }
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const createdArticle = await apiRequest<Article>("/api/articles", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      // Upload cover image, if one was selected.
      if (coverImage) {
        const imageData = new FormData();
        imageData.append("image", coverImage);

        await apiRequest(`/api/articles/${createdArticle.id}/cover-image`, {
          method: "POST",
          body: imageData,
        });
      }

      // Upload article document, if one was selected.
      if (articleDocument) {
        const documentData = new FormData();
        documentData.append("document", articleDocument);

        await apiRequest(`/api/articles/${createdArticle.id}/document`, {
          method: "POST",
          body: documentData,
        });
      }

      const data = await apiRequest<ArticlePaginationResponse>(
        "/api/articles?pageNumber=1&pageSize=6",
      );

      setArticles(data.articles);
      setPagination({
        pageNumber: data.pageNumber,
        totalPages: data.totalPages,
        totalCount: data.totalCount,
      });

      setIsFormVisible(false);
      setEditArticleId(null);

      setFormData({
        title: "",
        content: "",
        summary: "",
        author: "",
        category: "",
        status: "draft",
      });

      setCoverImage(null);
      setArticleDocument(null);

      if (coverImageRef.current) {
        coverImageRef.current.value = "";
      }

      if (documentRef.current) {
        documentRef.current.value = "";
      }
      showModal(
        "success",
        "Article Created",
        "Your article has been created successfully.",
      );
    } catch (error) {
      showModal(
        "error",
        "Creation failed",
        error instanceof Error ? error.message : "Unable to create article.",
      );
    }
  };

  return (
    <main className="min-h-dvh bg-[#F5F3EE] text-[#202B38] antialiased">
      {/* <!-- Main page --> */}
      <div className="min-h-dvh">
        {/* <!-- Header --> */}
        <header className="border-b border-[#E7E2D8] bg-[#FBFAF7]">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
            <div>
              <a href="index.html" className="inline-block">
                <h1 className="font-serif text-4xl font-bold tracking-tight text-[#172536] sm:text-5xl">
                  THE BOND<span className="text-[#B58B45]">.</span>
                </h1>
              </a>

              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8A806F] sm:text-xs">
                Independent Digital Journal
              </p>
            </div>

            <div className="flex flex-col gap-1 border-l-2 border-[#B58B45] pl-4">
              <p className="text-sm font-semibold text-[#283747]">
                The Editorial Desk
              </p>
              <p className="text-xs text-[#89877F]">
                Your newsroom. Your stories. Your publishing desk.
              </p>
            </div>
          </div>
        </header>

        {/* <!-- Main content --> */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10">
          {/* <!-- Page introduction --> */}
          <section className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#A27B3C]">
                Newsroom / Content Management
              </p>

              <h2 className="font-serif text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-5xl">
                Stories that matter.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#77766F] sm:text-base">
                Manage your publications, organise your stories, and keep your
                newsroom moving.
              </p>
            </div>

            <button
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#172536] px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-[#263C52] focus:outline-none focus:ring-2 focus:ring-[#B58B45] focus:ring-offset-2 sm:w-auto cursor-pointer"
              type="button"
              id="createArticleBtn"
              onClick={() => {
                setFormData({
                  title: "",
                  content: "",
                  summary: "",
                  author: "",
                  category: "",
                  status: "draft",
                });
                setEditArticleId(null);
                setIsFormVisible(true);
              }}
            >
              <span className="text-lg leading-none">+</span>
              Create Article
            </button>
          </section>

          {/* <!-- Editorial workspace --> */}
          <section className="overflow-hidden rounded-2xl border border-[#E8E3D9] bg-white shadow-[0_8px_35px_rgba(30,41,59,0.04)]">
            {/* <!-- Workspace heading --> */}
            <div className="border-b border-[#EEEAE2] px-5 py-5 sm:px-7 sm:py-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                    Publication workspace
                  </p>

                  <h3 className="mt-1 font-serif text-2xl font-bold text-[#172536]">
                    Articles
                  </h3>

                  <p className="mt-1 text-sm text-[#89877F]">
                    Review and manage your newsroom publications.
                  </p>
                </div>

                <span className="w-fit rounded-full border border-[#E8E1D4] bg-[#F8F6F0] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8B713F]">
                  Editorial management
                </span>
              </div>
            </div>

            {/* <!-- Article form --> */}
            <div
              id="articleFormContainer"
              hidden={!isFormVisible}
              className="border-b border-[#EEEAE2] bg-[#FBFAF7] p-5 sm:p-7 lg:p-8"
            >
              <div className="mb-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A27B3C]">
                  Editorial workspace
                </p>

                <h3 className="mt-2 font-serif text-2xl font-bold text-[#172536]">
                  Article details
                </h3>

                <p className="mt-1 text-sm text-[#89877F]">
                  Complete the information below to prepare your publication.
                </p>
              </div>

              <form
                id="articleForm"
                className="space-y-6"
                onSubmit={editArticleId !== null ? handleUpdate : handleCreate}
              >
                <div>
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-semibold text-[#344252]"
                  >
                    Article title
                  </label>

                  <input
                    type="text"
                    id="title"
                    name="title"
                    required
                    placeholder="Enter your article headline"
                    className="w-full rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm text-[#202B38] outline-none transition placeholder:text-[#AAA69C] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label
                    htmlFor="summary"
                    className="mb-2 block text-sm font-semibold text-[#344252]"
                  >
                    Article summary
                  </label>

                  <textarea
                    id="summary"
                    name="summary"
                    rows={4}
                    placeholder="Write a short introduction to your story"
                    className="w-full resize-y rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm text-[#202B38] outline-none transition placeholder:text-[#AAA69C] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                    value={formData.summary}
                    onChange={(e) =>
                      setFormData({ ...formData, summary: e.target.value })
                    }
                  ></textarea>
                </div>

                <div>
                  <label
                    htmlFor="content"
                    className="mb-2 block text-sm font-semibold text-[#344252]"
                  >
                    Article content
                  </label>

                  <textarea
                    id="content"
                    name="content"
                    rows={10}
                    required
                    placeholder="Write your full article here..."
                    className="w-full resize-y rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm leading-7 text-[#202B38] outline-none transition placeholder:text-[#AAA69C] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                  ></textarea>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="author"
                      className="mb-2 block text-sm font-semibold text-[#344252]"
                    >
                      Author
                    </label>

                    <input
                      type="text"
                      id="author"
                      name="author"
                      required
                      placeholder="Author's name"
                      className="w-full rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#AAA69C] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                      value={formData.author}
                      onChange={(e) =>
                        setFormData({ ...formData, author: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="category"
                      className="mb-2 block text-sm font-semibold text-[#344252]"
                    >
                      Category
                    </label>

                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      name="category"
                      required
                      className="w-full rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                    >
                      <option value="">Select a category</option>
                      <option value="finance">Finance</option>
                      <option value="technology">Technology</option>
                      <option value="entertainment">Entertainment</option>
                      <option value="business">Business</option>
                      <option value="education">Education</option>
                      <option value="health">Health</option>
                      <option value="politics">Politics</option>
                      <option value="sports">Sports</option>
                      <option value="environment">Environment</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="status"
                      className="mb-2 block text-sm font-semibold text-[#344252]"
                    >
                      Publication status
                    </label>

                    <select
                      id="status"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      name="status"
                      required
                      className="w-full rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                    >
                      <option value="">Select Status</option>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </div>

                {/* <!-- Attachments --> */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cover_image"
                      className="mb-2 block text-sm font-semibold text-[#344252]"
                    >
                      Cover image
                    </label>

                    <input
                      type="file"
                      id="cover_image"
                      ref={coverImageRef}
                      name="cover_image"
                      onChange={(event) => {
                        setCoverImage(event.target.files?.[0] ?? null);
                      }}
                      accept="image/jpeg,image/png"
                      className="block w-full cursor-pointer rounded-lg border border-[#DEDCD5] bg-white text-xs text-[#77766F] file:mr-3 file:border-0 file:bg-[#F3EFE6] file:px-4 file:py-3 file:text-xs file:font-semibold file:text-[#806333] hover:file:bg-[#EBE4D6] sm:text-sm"
                    />

                    <p className="mt-2 text-xs text-[#99948A]">
                      Accepted formats: JPG and PNG.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="document"
                      className="mb-2 block text-sm font-semibold text-[#344252]"
                    >
                      Article document
                    </label>

                    <input
                      type="file"
                      ref={documentRef}
                      id="document"
                      name="document"
                      onChange={(event) => {
                        setArticleDocument(event.target.files?.[0] ?? null);
                      }}
                      accept=".pdf,.doc,.docx"
                      className="block w-full cursor-pointer rounded-lg border border-[#DEDCD5] bg-white text-xs text-[#77766F] file:mr-3 file:border-0 file:bg-[#F3EFE6] file:px-4 file:py-3 file:text-xs file:font-semibold file:text-[#806333] hover:file:bg-[#EBE4D6] sm:text-sm"
                    />

                    <p className="mt-2 text-xs text-[#99948A]">
                      Accepted formats: PDF, DOC and DOCX.
                    </p>
                  </div>
                </div>

                {/* <!-- Form actions --> */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#EAE5DC] pt-6 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    id="cancelArticleBtn"
                    onClick={() => {
                      setIsFormVisible(false);
                      setEditArticleId(null);

                      setFormData({
                        title: "",
                        content: "",
                        summary: "",
                        author: "",
                        category: "",
                        status: "draft",
                      });
                    }}
                    className="rounded-lg border border-[#DEDCD5] bg-white px-6 py-3 text-sm font-semibold text-[#596574] transition hover:bg-[#F5F3EE] focus:outline-none focus:ring-2 focus:ring-[#B58B45]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-[#172536] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263C52] focus:outline-none focus:ring-2 focus:ring-[#B58B45] focus:ring-offset-2 cursor-pointer"
                  >
                    Save Article
                  </button>
                </div>
              </form>
            </div>

            {/* <!-- Search and filters --> */}
            <div className="border-b border-[#EEEAE2] bg-[#FBFAF7] px-5 py-5 sm:px-7 sm:py-6">
              <div className="mb-4">
                <p className="text-sm font-semibold text-[#344252]">
                  Find a publication
                </p>

                <p className="mt-1 text-xs text-[#89877F]">
                  Search and organise articles by keyword, category, or status.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* <!-- Search --> */}
                <div>
                  <label
                    htmlFor="searchInput"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#77766F]"
                  >
                    Search
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#9A958B]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8"></circle>
                        <path d="m21 21-4.35-4.35"></path>
                      </svg>
                    </span>

                    <input
                      type="search"
                      id="searchInput"
                      placeholder="Search articles..."
                      className="w-full rounded-lg border border-[#DEDCD5] bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-[#AAA69C] focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                    />
                  </div>
                </div>

                {/* <!-- Category filter --> */}
                <div>
                  <label
                    htmlFor="categoryFilter"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#77766F]"
                  >
                    Category
                  </label>

                  <select
                    id="categoryFilter"
                    className="w-full rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm text-[#344252] outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                  >
                    <option value="">All Categories</option>
                    <option value="finance">Finance</option>
                    <option value="technology">Technology</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="business">Business</option>
                    <option value="education">Education</option>
                    <option value="health">Health</option>
                    <option value="politics">Politics</option>
                    <option value="sports">Sports</option>
                    <option value="environment">Environment</option>
                  </select>
                </div>

                {/* <!-- Status filter --> */}
                <div>
                  <label
                    htmlFor="statusFilter"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#77766F]"
                  >
                    Publication status
                  </label>

                  <select
                    id="statusFilter"
                    className="w-full rounded-lg border border-[#DEDCD5] bg-white px-4 py-3 text-sm text-[#344252] outline-none transition focus:border-[#B58B45] focus:ring-2 focus:ring-[#B58B45]/15"
                  >
                    <option value="">All Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
            </div>

            {/* <!-- Articles section --> */}
            <div className="px-4 py-5 sm:px-7 sm:py-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#172536]">
                    Recent publications
                  </h3>

                  <p className="mt-1 text-xs text-[#89877F]">
                    Your latest newsroom entries.
                  </p>
                </div>

                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A27B3C]">
                  The Bond Journal
                </span>
              </div>

              {/* <!-- Article cards --> */}
              <div
                id="articlesContainer"
                className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
              >
                {articles.map((article) => (
                  // <div key={article.id}>{article.title}</div>
                  <div
                    key={article.id}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E3D9] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* Cover image */}
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#ECE8DF]">
                      {article.coverImagePath ? (
                        <img
                          src={`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/articles/${article.id}/cover-image`}
                          alt={`Cover image for ${article.title}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="font-serif text-2xl font-bold tracking-tight text-[#C5BFB3]">
                            THE BOND.
                          </span>
                        </div>
                      )}
                    </div>
                    {/* Article body */}
                    <div className="flex flex-1 flex-col p-5">
                      {/* Category and author */}
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#A47B38]">
                        {article.category} • By {article.author}
                      </p>

                      {/* Title */}
                      <h3 className="font-serif text-xl font-bold leading-snug text-[#172536] transition hover:text-[#A47B38]">
                        {article.title}
                      </h3>

                      {/* Summary */}
                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#827D73]">
                        {article.summary ||
                          "No summary has been provided for this article."}
                      </p>
                    </div>
                    {/* Footer and status */}
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#EEEAE2] pt-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                          article.status?.toLowerCase() === "published"
                            ? "bg-[#E8F0EA] text-[#42634B]"
                            : article.status?.toLowerCase() === "draft"
                              ? "bg-[#F6F0E4] text-[#A47B38]"
                              : "bg-[#F0EFEC] text-[#716E67]"
                        }`}
                      >
                        {article.status ?? "Unknown"}
                      </span>
                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => editArticle(article.id)}
                          className="rounded-lg border border-[#DCD6CA] px-3 py-2 text-xs font-semibold text-[#172536] transition hover:border-[#172536] hover:bg-[#172536] hover:text-white"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteArticle(article.id, article.title)
                          }
                          className="rounded-lg border border-[#E8D9D5] px-3 py-2 text-xs font-semibold text-[#A34D43] transition hover:border-[#A34D43] hover:bg-[#A34D43] hover:text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* <!-- Pagination --> */}
              <div
                id="paginationContainer"
                className="mt-8 flex flex-col gap-4 border-t border-[#EEEAE2] pt-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <p
                  id="paginationInfo"
                  className="text-xs leading-5 text-[#89877F]"
                ></p>

                <div
                  id="paginationButtons"
                  className="flex flex-wrap items-center gap-2"
                ></div>
              </div>
            </div>
          </section>

          {/* <!-- Footer --> */}
          <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#E5E0D6] py-6 text-center sm:flex-row sm:text-left">
            <p className="font-serif text-lg font-bold tracking-tight text-[#172536]">
              THE BOND<span className="text-[#B58B45]">.</span>
            </p>

            <p className="text-xs text-[#99948A]">
              An independent digital journal. Stories that matter.
            </p>
          </footer>
        </div>
      </div>

      {modal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#172536]/60 px-4 backdrop-blur-sm"
          role="presentation"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#F5F3EE] p-7 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            {/* Modal heading */}
            <div className="mb-4">
              <p
                className={`mb-2 text-xs font-bold uppercase tracking-[0.2em] ${
                  modal.type === "success"
                    ? "text-green-700"
                    : modal.type === "error"
                      ? "text-red-700"
                      : modal.type === "warning" || modal.type === "confirm"
                        ? "text-[#B58B45]"
                        : "text-[#172536]"
                }`}
              >
                {modal.type === "confirm" ? "Confirmation" : modal.type}
              </p>

              <h2
                id="modal-title"
                className="font-serif text-2xl font-bold text-[#172536]"
              >
                {modal.title}
              </h2>
            </div>

            {/* Modal message */}
            <p className="text-sm leading-7 text-[#77766F]">{modal.message}</p>

            {/* Modal actions */}
            <div className="mt-7 flex justify-end gap-3">
              {modal.type === "confirm" && (
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-[#DEDCD5] px-5 py-2.5 text-sm font-semibold text-[#344252] hover:bg-white"
                >
                  Cancel
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (modal.type === "confirm") {
                    modal.onConfirm?.();
                  }

                  closeModal();
                }}
                className="rounded-lg bg-[#172536] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263D55]"
              >
                {modal.type === "confirm" ? "Confirm" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
