async function loadHeader() {
  try {
    const response = await fetch("./components/header.html");
    if (!response.ok) throw new Error(`Header request failed (${response.status})`);

    document.getElementById("header").innerHTML = await response.text();
  } catch (error) {
    console.error("Header loading error:", error);
  }
}

async function loadFooter() {
  try {
    const response = await fetch("./components/footer.html");
    if (!response.ok) throw new Error(`Footer request failed (${response.status})`);

    document.getElementById("footer").innerHTML = await response.text();
  } catch (error) {
    console.error("Footer loading error:", error);
  }
}

loadHeader();
loadFooter();

function renderBooks(books) {
  const bookList = document.getElementById("books-list");

  bookList.innerHTML = books
    .map((book) => {
      const title = book.title || "Untitled book";
      const author = book.author || "Unknown author";
      const status = book.status || "Unknown";
      const rating = book.rating > 0 ? `${book.rating} / 5` : "";

      return `
      <article class="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex items-start justify-between gap-3">
          <h3 class="min-w-0 flex-1 text-wrap text-lg font-semibold leading-snug text-indigo-950">${title}</h3>
          <span class="max-w-28 shrink-0 whitespace-normal rounded-full bg-indigo-50 px-3 py-1 text-center text-xs font-medium capitalize leading-tight text-indigo-800">${status}</span>
        </div>
        <div class="flex-1">
          <p class="mt-1 text-sm text-slate-600">by ${author}</p>
        </div>
        <div class="mt-1 flex items-center justify-between">
          ${rating ? `<span class="text-sm text-amber-600" aria-label="Rating: ${rating}">&#9733; ${rating}</span>` : ""}
          <div class="ml-auto flex items-center gap-2">
            <button type="button" class="rounded-lg border border-indigo-200 px-3 py-2 text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50" aria-label="Edit ${title}" title="Edit" disabled>
              <i class="fa-solid fa-pen" aria-hidden="true"></i>
            </button>
            <button type="button" class="rounded-lg border border-red-200 px-3 py-2 text-red-700 disabled:cursor-not-allowed disabled:opacity-50" aria-label="Delete ${title}" title="Delete" disabled>
              <i class="fa-solid fa-trash" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </article>`;
    })
    .join("");
}

function showBooksMessage(message, isError = false) {
  const messageElement = document.getElementById("books-message");
  messageElement.className = isError ? "rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" : "rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600";
  messageElement.textContent = message;
}

async function loadBooks() {
  const loadingElement = document.getElementById("books-loading");
  const messageElement = document.getElementById("books-message");

  try {
    const { getBooks } = await import("../services/bookService.js");
    const books = await getBooks();

    loadingElement.classList.add("hidden");

    if (books.length === 0) {
      showBooksMessage("No books yet. Your library is empty.");
      return;
    }

    messageElement.classList.add("hidden");
    renderBooks(books);
  } catch (error) {
    console.error("Books loading error:", error);
    loadingElement.classList.add("hidden");
    showBooksMessage("We couldn’t load your books. Check that json-server is running, then refresh the page.", true);
  }
}

loadBooks();
