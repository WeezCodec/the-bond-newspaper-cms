// --------------------------------------------------
// ARTICLE IDENTIFICATION
// --------------------------------------------------

const urlParams = new URLSearchParams(window.location.search);
const articleId = urlParams.get("id");

// --------------------------------------------------
// DOM ELEMENTS
// --------------------------------------------------

const readerCategory = document.getElementById("readerCategory");
const readerTitle = document.getElementById("readerTitle");
const readerSummary = document.getElementById("readerSummary");
const readerAuthor = document.getElementById("readerAuthor");
const readerDate = document.getElementById("readerDate");
const readerStatus = document.getElementById("readerStatus");
const readerContent = document.getElementById("readerContent");

const readerImageContainer = document.getElementById("readerImageContainer");
const readerImage = document.getElementById("readerImage");

const readerDocumentContainer = document.getElementById(
  "readerDocumentContainer",
);
const readerDocumentName = document.getElementById("readerDocumentName");
const readerDocumentType = document.getElementById("readerDocumentType");
const readerDocumentDownload = document.getElementById(
  "readerDocumentDownload",
);

const closeArticleReader = document.getElementById("closeArticleReader");
const backToArticles = document.getElementById("backToArticles");

// --------------------------------------------------
// NAVIGATION
// --------------------------------------------------

function goBackToArticles() {
  window.location.href = "index.html";
}

closeArticleReader.addEventListener("click", goBackToArticles);
backToArticles.addEventListener("click", goBackToArticles);

// --------------------------------------------------
// FORMATTING HELPERS
// --------------------------------------------------

function formatFileSize(bytes) {
  if (bytes == null || bytes <= 0) return "";

  if (bytes < 1024) {
    return `${bytes} Bytes`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatPublicationDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const publicationDate = new Date(dateValue);

  if (Number.isNaN(publicationDate.getTime())) {
    return "Date unavailable";
  }

  return publicationDate.toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// --------------------------------------------------
// STATUS PRESENTATION
// --------------------------------------------------

function updateReaderStatus(statusValue) {
  const status = statusValue || "Unknown";
  const normalizedStatus = status.toLowerCase();

  readerStatus.textContent = status;

  // Remove previous status styling.
  readerStatus.className =
    "rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em]";

  if (normalizedStatus === "published") {
    readerStatus.classList.add(
      "border-[#D5E5D8]",
      "bg-[#E8F0EA]",
      "text-[#42634B]",
    );
  } else if (normalizedStatus === "draft") {
    readerStatus.classList.add(
      "border-[#E9DFC9]",
      "bg-[#F6F0E4]",
      "text-[#A47B38]",
    );
  } else {
    readerStatus.classList.add(
      "border-[#E2DDD3]",
      "bg-white",
      "text-[#716E67]",
    );
  }
}

// --------------------------------------------------
// COVER IMAGE
// --------------------------------------------------

function loadCoverImage(articleId, hasCoverImage) {
  readerImageContainer.classList.add("hidden");

  readerImage.onload = () => {
    readerImageContainer.classList.remove("hidden");
  };

  readerImage.onerror = () => {
    readerImageContainer.classList.add("hidden");
  };

  if (!hasCoverImage) {
    readerImage.removeAttribute("src");
    return;
  }

  readerImage.src = `/api/articles/${encodeURIComponent(articleId)}/cover-image`;
}

// --------------------------------------------------
// ATTACHED DOCUMENT
// --------------------------------------------------

function loadAttachedDocument(article) {
  if (!article.documentFileName) {
    readerDocumentContainer.classList.add("hidden");
    readerDocumentDownload.removeAttribute("href");
    return;
  }

  readerDocumentContainer.classList.remove("hidden");

  readerDocumentName.textContent = article.documentFileName;

  const documentSize = formatFileSize(article.documentSizeBytes);

  const documentType = article.documentContentType || "Document";

  readerDocumentType.textContent = documentSize
    ? `${documentType} • ${documentSize}`
    : documentType;

  readerDocumentDownload.href = `/api/articles/${encodeURIComponent(article.id)}/document`;

  readerDocumentDownload.setAttribute("download", article.documentFileName);

  readerDocumentDownload.removeAttribute("aria-disabled");
}

// --------------------------------------------------
// DISPLAY ARTICLE
// --------------------------------------------------

function displayArticle(article) {
  readerCategory.textContent = article.category || "Uncategorized";

  readerTitle.textContent = article.title || "Untitled Article";

  readerSummary.textContent = article.summary || "";
  readerSummary.classList.toggle("hidden", !article.summary);

  readerAuthor.textContent = article.author || "Unknown Author";

  readerDate.textContent = formatPublicationDate(article.createdAt);

  readerContent.textContent =
    article.content || "No article content available.";

  updateReaderStatus(article.status);

  loadCoverImage(article.id, Boolean(article.coverImagePath));

  loadAttachedDocument(article);
}

// --------------------------------------------------
// ERROR STATE
// --------------------------------------------------

function displayError(message) {
  readerTitle.textContent = "Unable to load article";

  readerCategory.textContent = "";
  readerSummary.textContent = "";
  readerSummary.classList.add("hidden");

  readerAuthor.textContent = "";
  readerDate.textContent = "";

  readerContent.textContent = message;

  readerStatus.textContent = "";
  readerStatus.className = "";

  readerImageContainer.classList.add("hidden");
  readerImage.removeAttribute("src");

  readerDocumentContainer.classList.add("hidden");
  readerDocumentDownload.removeAttribute("href");
}

// --------------------------------------------------
// LOAD ARTICLE
// --------------------------------------------------

async function loadArticle() {
  try {
    if (!articleId || !/^\d+$/.test(articleId)) {
      throw new Error("Invalid or missing article ID.");
    }

    readerTitle.textContent = "Loading article...";
    readerContent.textContent = "Please wait while the article loads.";

    const response = await fetch(
      `/api/articles/${encodeURIComponent(articleId)}`,
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("The requested article could not be found.");
      }

      throw new Error(
        `Failed to retrieve article. Server responded with ${response.status}.`,
      );
    }

    const article = await response.json();

    displayArticle(article);
  } catch (error) {
    console.error("Article loading error:", error);

    displayError(error.message);
  }
}

// --------------------------------------------------
// INITIALIZE READER
// --------------------------------------------------

loadArticle();
