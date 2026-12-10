
import type { Article } from "@/types/article";

interface ArticleReaderProps {
  article: Article;
}

export default function ArticleReader({ article }: ArticleReaderProps) {
  const apiBaseUrl = "/backend-api";

  return (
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

      {article.coverImagePath && (
        <div className="mt-10 overflow-hidden rounded-xl">
          <img
            src={`${apiBaseUrl}/api/articles/${article.id}/cover-image`}
            alt={article.title}
            className="w-full max-h-[550px] object-cover"
          />
        </div>
      )}

      <div className="mt-12">
        <div className="whitespace-pre-wrap break-words text-lg leading-9 text-[#263442]">
          {article.content}
        </div>
      </div>

      {article.documentPath && (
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
  );
}
