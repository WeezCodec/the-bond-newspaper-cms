const createArticleBtn = document.getElementById("createArticleBtn");
const cancelArticleBtn = document.getElementById("cancelArticleBtn");
const articleFormContainer = document.getElementById("articleFormContainer");
const articleForm = document.getElementById("articleForm");
const articlesContainer = document.getElementById("articlesContainer");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const paginationInfo = document.getElementById("paginationInfo");
const paginationButtons = document.getElementById("paginationButtons");

let currentPage = 1;
const pageSize = 6;
let searchTimeout;
let editingArticleId = null;

// --------------------------------------------------
// FORM NAVIGATION
// --------------------------------------------------

createArticleBtn.addEventListener("click", () => {
  articleForm.reset();
  editingArticleId = null;

  articleFormContainer.removeAttribute("hidden");
  articlesContainer.setAttribute("hidden", "");
});

cancelArticleBtn.addEventListener("click", () => {
  articleForm.reset();
  editingArticleId = null;

  articleFormContainer.setAttribute("hidden", "");
  articlesContainer.removeAttribute("hidden");
});

// --------------------------------------------------
// LOAD ARTICLES
// --------------------------------------------------

async function loadArticles(pageNumber = 1) {
  currentPage = pageNumber;

  articlesContainer.textContent = "Loading articles...";

  const params = new URLSearchParams({
    pageNumber: currentPage,
    pageSize: pageSize,
    search: searchInput.value.trim(),
    category: categoryFilter.value,
    status: statusFilter.value,
  });

  try {
    const response = await fetch(`/api/articles?${params}`);

    if (!response.ok) {
      throw new Error(`Failed to load articles: ${response.status}`);
    }

    const data = await response.json();

    // Handle an invalid page after deleting the last article on that page.
    if (data.totalPages > 0 && currentPage > data.totalPages) {
      await loadArticles(data.totalPages);
      return;
    }

    const articles = data.articles ?? [];

    articlesContainer.innerHTML = "";

    if (articles.length === 0) {
      articlesContainer.innerHTML = `
        <div class="col-span-full rounded-2xl border border-dashed border-[#DCD6CA] bg-white px-6 py-16 text-center">
          <p class="font-serif text-2xl font-bold text-[#172536]">
            No articles found
          </p>
          <p class="mt-2 text-sm text-[#827D73]">
            Try adjusting your search or filters.
          </p>
        </div>
      `;
    } else {
      articles.forEach((article) => {
        renderArticleCard(article);
      });
    }

    paginationInfo.textContent =
      data.totalCount === 0
        ? "No articles to display"
        : `Showing page ${data.pageNumber} of ${data.totalPages} (${data.totalCount} articles)`;

    renderPagination(data.pageNumber, data.totalPages);
  } catch (error) {
    console.error("Unable to load articles:", error);

    articlesContainer.textContent =
      "Unable to load articles. Please try again.";

    paginationInfo.textContent = "";
    paginationButtons.innerHTML = "";
  }
}

// --------------------------------------------------
// ARTICLE CARD
// --------------------------------------------------

function renderArticleCard(article) {
  const card = document.createElement("div");
  const imageContainer = document.createElement("div");
  const articleBody = document.createElement("div");

  const articleTitle = document.createElement("h3");
  const metadata = document.createElement("p");
  const summary = document.createElement("p");

  const status = document.createElement("span");
  const editButton = document.createElement("button");
  const deleteButton = document.createElement("button");

  const actionContainer = document.createElement("div");
  const footer = document.createElement("div");

  // CARD STRUCTURE
  card.className =
    "flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E3D9] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg";

  imageContainer.className =
    "aspect-[16/9] w-full overflow-hidden bg-[#ECE8DF]";

  // COVER IMAGE
  if (article.coverImagePath) {
    const coverImage = document.createElement("img");

    coverImage.src = `/api/articles/${article.id}/cover-image`;
    coverImage.alt = `Cover image for ${article.title}`;
    coverImage.loading = "lazy";

    coverImage.className =
      "h-full w-full object-cover transition duration-500 hover:scale-105";

    imageContainer.appendChild(coverImage);
  } else {
    imageContainer.className += " flex items-center justify-center";

    const placeholder = document.createElement("span");

    placeholder.textContent = "THE BOND.";
    placeholder.className =
      "font-serif text-2xl font-bold tracking-tight text-[#C5BFB3]";

    imageContainer.appendChild(placeholder);
  }

  // ARTICLE BODY
  articleBody.className = "flex flex-1 flex-col p-5";

  // CATEGORY AND AUTHOR
  metadata.textContent = `${article.category}  •  By ${article.author}`;

  metadata.className =
    "mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#A47B38]";

  // TITLE
  articleTitle.textContent = article.title;

  articleTitle.className =
    "cursor-pointer font-serif text-xl font-bold leading-snug text-[#172536] transition hover:text-[#A47B38]";

  articleTitle.addEventListener("click", () => {
    window.location.href = `reader.html?id=${article.id}`;
  });

  // SUMMARY
  summary.textContent =
    article.summary || "No summary has been provided for this article.";

  summary.className = "mt-3 line-clamp-3 text-sm leading-7 text-[#827D73]";

  // FOOTER
  footer.className =
    "mt-auto flex items-center justify-between gap-3 border-t border-[#EEEAE2] pt-5";

  // STATUS BADGE
  status.textContent = article.status ?? "Unknown";

  const articleStatus = (article.status ?? "").toLowerCase();

  if (articleStatus === "published") {
    status.className =
      "inline-flex rounded-full bg-[#E8F0EA] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#42634B]";
  } else if (articleStatus === "draft") {
    status.className =
      "inline-flex rounded-full bg-[#F6F0E4] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#A47B38]";
  } else {
    status.className =
      "inline-flex rounded-full bg-[#F0EFEC] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#716E67]";
  }

  // ACTION BUTTONS
  actionContainer.className = "flex items-center gap-2";

  editButton.type = "button";
  editButton.textContent = "Edit";

  editButton.className =
    "rounded-lg border border-[#DCD6CA] px-3 py-2 text-xs font-semibold text-[#172536] transition hover:border-[#172536] hover:bg-[#172536] hover:text-white";

  editButton.addEventListener("click", () => {
    editArticle(article.id);
  });

  deleteButton.type = "button";
  deleteButton.textContent = "Delete";

  deleteButton.className =
    "rounded-lg border border-[#E8D9D5] px-3 py-2 text-xs font-semibold text-[#A34D43] transition hover:border-[#A34D43] hover:bg-[#A34D43] hover:text-white";

  deleteButton.addEventListener("click", () => {
    deleteArticle(article.id, article.title);
  });

  // ASSEMBLE CARD
  actionContainer.append(editButton, deleteButton);
  footer.append(status, actionContainer);

  articleBody.append(metadata, articleTitle, summary, footer);
  card.append(imageContainer, articleBody);

  articlesContainer.appendChild(card);
}

// --------------------------------------------------
// EDIT ARTICLE
// --------------------------------------------------

async function editArticle(articleId) {
  try {
    const response = await fetch(`/api/articles/${articleId}`);

    if (!response.ok) {
      throw new Error(`Unable to retrieve article: ${response.status}`);
    }

    const article = await response.json();

    document.getElementById("title").value = article.title ?? "";
    document.getElementById("content").value = article.content ?? "";
    document.getElementById("summary").value = article.summary ?? "";
    document.getElementById("author").value = article.author ?? "";
    document.getElementById("category").value = (
      article.category ?? ""
    ).toLowerCase();
    document.getElementById("status").value = (
      article.status ?? ""
    ).toLowerCase();

    editingArticleId = articleId;

    articleFormContainer.removeAttribute("hidden");
    articlesContainer.setAttribute("hidden", "");
  } catch (error) {
    console.error("Unable to edit article:", error);
    alert(error.message);
  }
}

// --------------------------------------------------
// DELETE ARTICLE
// --------------------------------------------------

async function deleteArticle(articleId, articleTitle) {
  const confirmed = confirm(
    `Are you sure you want to delete "${articleTitle}"?`,
  );

  if (!confirmed) return;

  try {
    const response = await fetch(`/api/articles/${articleId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status}`);
    }

    alert("Article deleted successfully.");

    await loadArticles(currentPage);
  } catch (error) {
    console.error("Unable to delete article:", error);
    alert(error.message);
  }
}

// --------------------------------------------------
// PAGINATION
// --------------------------------------------------

function renderPagination(pageNumber, totalPages) {
  paginationButtons.innerHTML = "";

  if (totalPages <= 1) return;

  function createPageButton(label, page, disabled = false, active = false) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;
    button.disabled = disabled;

    button.className = active
      ? "rounded-lg bg-[#172536] px-4 py-2 text-sm font-semibold text-white"
      : "rounded-lg border border-[#DCD6CA] bg-white px-4 py-2 text-sm font-semibold text-[#172536] transition hover:border-[#172536] hover:bg-[#F5F3EE] disabled:cursor-not-allowed disabled:opacity-40";

    button.addEventListener("click", () => {
      loadArticles(page);
    });

    paginationButtons.appendChild(button);
  }

  createPageButton("Previous", pageNumber - 1, pageNumber === 1);

  for (let page = 1; page <= totalPages; page++) {
    createPageButton(page, page, false, page === pageNumber);
  }

  createPageButton("Next", pageNumber + 1, pageNumber === totalPages);
}

// --------------------------------------------------
// SEARCH AND FILTERS
// --------------------------------------------------

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(() => {
    loadArticles(1);
  }, 400);
});

categoryFilter.addEventListener("change", () => {
  loadArticles(1);
});

statusFilter.addEventListener("change", () => {
  loadArticles(1);
});

// --------------------------------------------------
// CREATE / UPDATE ARTICLE + FILE UPLOADS
// --------------------------------------------------

articleForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(articleForm);

  const articleData = {
    title: formData.get("title"),
    author: formData.get("author"),
    content: formData.get("content"),
    summary: formData.get("summary"),
    category: formData.get("category"),
    status: formData.get("status"),
  };

  const coverImage = formData.get("cover_image");
  const attachedDocument = formData.get("document");

  const isEditing = editingArticleId !== null;

  try {
    const response = await fetch(
      isEditing ? `/api/articles/${editingArticleId}` : "/api/articles",
      {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(articleData),
      },
    );

    if (!response.ok) {
      throw new Error(`Article submission failed: ${response.status}`);
    }

    let articleId;

    if (isEditing) {
      articleId = editingArticleId;
    } else {
      const createdArticle = await response.json();
      articleId = createdArticle.id;
    }

    if (!articleId) {
      throw new Error("The API did not return a valid article ID.");
    }

    // COVER IMAGE UPLOAD
    if (coverImage && coverImage.size > 0) {
      const imageData = new FormData();
      imageData.append("image", coverImage);

      const imageUpload = await fetch(
        `/api/articles/${articleId}/cover-image`,
        {
          method: "POST",
          body: imageData,
        },
      );

      if (!imageUpload.ok) {
        throw new Error(`Cover image upload failed: ${imageUpload.status}`);
      }
    }

    // DOCUMENT UPLOAD
    if (attachedDocument && attachedDocument.size > 0) {
      const documentData = new FormData();
      documentData.append("document", attachedDocument);

      const documentUpload = await fetch(
        `/api/articles/${articleId}/document`,
        {
          method: "POST",
          body: documentData,
        },
      );

      if (!documentUpload.ok) {
        throw new Error(`Document upload failed: ${documentUpload.status}`);
      }
    }

    alert(
      isEditing
        ? "Article updated successfully."
        : "Article created successfully.",
    );

    articleForm.reset();
    editingArticleId = null;

    articleFormContainer.setAttribute("hidden", "");
    articlesContainer.removeAttribute("hidden");

    await loadArticles(1);
  } catch (error) {
    console.error("Article submission failed:", error);
    alert(error.message);
  }
});

// --------------------------------------------------
// INITIAL LOAD
// --------------------------------------------------

loadArticles();
