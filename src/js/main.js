async function loadHeader() {
  try {
    const response = await fetch("./components/header.html");
    if (!response.ok) throw new Error(`Header request failed (${response.status})`);
    document.getElementById("header").innerHTML = await response.text();
    document.getElementById("add-book-button").addEventListener("click", () => openBookForm());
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

let books = [];
let editingBookId = null;
const formPanel = document.getElementById("book-form-panel");
const bookForm = document.getElementById("book-form");

function renderBooks(bookItems) {
  const bookList = document.getElementById("books-list");
  const selectedStatus = document.getElementById("books-status-filter").value.toLowerCase();
  const filteredBooks = selectedStatus === "all"
    ? bookItems
    : bookItems.filter((book) => String(book.status || "").trim().toLowerCase() === selectedStatus);

  bookList.innerHTML = filteredBooks
    .map((book) => {
      const title = book.title || "Untitled book";
      const author = book.author || "Unknown author";
      const status = book.status || "Unknown";
      const rating = Number(book.rating) > 0 ? `${book.rating} / 5` : "";

      return `
      <article class="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex items-start justify-between gap-3">
          <h3 class="min-w-0 flex-1 text-wrap text-lg font-semibold leading-snug text-indigo-950">${title}</h3>
          <span class="max-w-28 shrink-0 whitespace-normal rounded-full bg-indigo-50 px-3 py-1 text-center text-xs font-medium capitalize leading-tight text-indigo-800">${status}</span>
        </div>
        <div class="flex-1"><p class="mt-1 text-sm text-slate-600">by ${author}</p></div>
        <div class="mt-1 flex items-center justify-between">
          ${rating ? `<span class="text-sm text-amber-600" aria-label="Rating: ${rating}">&#9733; ${rating}</span>` : ""}
          <div class="ml-auto flex items-center gap-2">
          <button type="button" data-edit-book="${book.id}" class="cursor-pointer rounded-lg border border-indigo-200 px-3 py-2 text-indigo-700" aria-label="Edit ${title}" title="Edit">
              <i class="fa-solid fa-pen" aria-hidden="true"></i>
            </button>
            <button type="button" data-delete-book="${book.id}" class="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-red-700" aria-label="Delete ${title}" title="Delete">
              <i class="fa-solid fa-trash" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </article>`;
    })
    .join("");
}

document.getElementById("books-status-filter").addEventListener("change", () => renderBooks(books));

function updateStatistics(bookItems) {
  const counts = { "to read": 0, reading: 0, finished: 0 };
  const finishedBooks = [];

  bookItems.forEach((book) => {
    const status = String(book.status || "")
      .trim()
      .toLowerCase();
    if (counts[status] !== undefined) counts[status] += 1;
    if (status === "finished") finishedBooks.push(book);
  });

  const averageRating = finishedBooks.length ? (finishedBooks.reduce((total, book) => total + (Number(book.rating) || 0), 0) / finishedBooks.length).toFixed(1) : "0.0";
  const statusCardClass = "bg-white border border-slate-200 rounded-xl p-5 shadow-sm";
  const statusCards = [
    { status: "To Read", count: counts["to read"], description: "Waiting to read" },
    { status: "Reading", count: counts.reading, description: "Currently reading" },
    { status: "Finished", count: counts.finished, description: "Completed books" },
  ];
  const statusCardsHTML = statusCards
    .map((card) => {
      const backgroundColor = card.status === "Finished" ? "bg-emerald-50" : "bg-white";
      const textColor = card.status === "Finished" ? "text-emerald-600" : card.status === "Reading" ? "text-blue-600" : "text-amber-600";

      return `
      <div class="${statusCardClass} ${backgroundColor}">
        <p class="text-sm text-slate-500">${card.status}</p>
        <h3 class="text-3xl font-bold ${textColor} mt-2">${card.count}</h3>
        <p class="text-xs text-slate-400 mt-1">${card.description}</p>
      </div>`;
    })
    .join("");

  document.getElementById("statistics-container").innerHTML = `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="bg-indigo-900 text-white rounded-xl p-5 shadow-sm">
        <p class="text-sm text-indigo-200">Total Books</p>
        <h3 class="text-3xl font-bold mt-2">${bookItems.length}</h3>
        <p class="text-xs text-indigo-200 mt-1">Books in library</p>
      </div>
      ${statusCardsHTML}
    </div>
    <section class="bg-indigo-50 border border-indigo-100 rounded-xl p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h2 class="font-semibold text-indigo-950">Average Finished Book Rating</h2>
        <p class="text-sm text-indigo-700 mt-1">Your average rating across completed books</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-3xl font-bold text-indigo-900">${averageRating}</span>
        <span class="text-amber-500 text-xl">★★★★★</span>
      </div>
    </section>`;
}

function showBooksMessage(message, isError = false) {
  const messageElement = document.getElementById("books-message");
  messageElement.className = isError ? "rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" : "rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600";
  messageElement.textContent = message;
}

function showSuccessMessage(message) {
  window.alert(message);
}

async function loadBooks(showLoading = false) {
  const loadingElement = document.getElementById("books-loading");
  const messageElement = document.getElementById("books-message");
  if (showLoading) loadingElement.classList.remove("hidden");
  try {
    const { getBooks } = await import("../services/bookService.js");
    books = await getBooks();
    loadingElement.classList.add("hidden");
    messageElement.classList.add("hidden");
    renderBooks(books);
    updateStatistics(books);
    if (books.length === 0) showBooksMessage("No books yet. Your library is empty.");
  } catch (error) {
    console.error("Books loading error:", error);
    loadingElement.classList.add("hidden");
    showBooksMessage("We couldn't load your books. Check that json-server is running, then refresh the page.", true);
  }
}

function clearValidation() {
  document.getElementById("title-error").textContent = "";
  document.getElementById("author-error").textContent = "";
  document.getElementById("status-error").textContent = "";
  document.getElementById("rating-error").textContent = "";
  document.getElementById("form-error").textContent = "";
}

function validateBook() {
  let isValid = true;
  const title = document.getElementById("book-title").value.trim();
  const author = document.getElementById("book-author").value.trim();
  const status = document.getElementById("book-status").value;
  const ratingText = document.getElementById("book-rating").value;
  const rating = Number(ratingText);

  if (title === "") {
    document.getElementById("title-error").textContent = "Please enter a title.";
    isValid = false;
  }

  if (author === "") {
    document.getElementById("author-error").textContent = "Please enter an author.";
    isValid = false;
  }

  if (status !== "To Read" && status !== "Reading" && status !== "Finished") {
    document.getElementById("status-error").textContent = "Please select a valid status.";
    isValid = false;
  }

  if (ratingText === "" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    document.getElementById("rating-error").textContent = "Enter a whole number from 1 to 5.";
    isValid = false;
  }

  return isValid;
}

function openBookForm(book = null) {
  editingBookId = book ? book.id : null;
  bookForm.reset();
  clearValidation();
  document.getElementById("book-form-heading").textContent = book ? "Edit Book" : "Add a Book";
  document.getElementById("save-book-button").textContent = book ? "Update Book" : "Save Book";
  if (book) {
    document.getElementById("book-title").value = book.title || "";
    document.getElementById("book-author").value = book.author || "";
    document.getElementById("book-status").value = book.status || "";
    document.getElementById("book-rating").value = book.rating ?? "";
  }
  document.getElementById("form-error").textContent = "";
  formPanel.classList.remove("hidden");
  document.getElementById("book-title").focus();
}

function closeBookForm() {
  formPanel.classList.add("hidden");
  bookForm.reset();
  clearValidation();
  editingBookId = null;
}

document.getElementById("close-book-form").addEventListener("click", closeBookForm);
document.getElementById("cancel-book-form").addEventListener("click", closeBookForm);

const fields = [
  ["book-title", "title-error"],
  ["book-author", "author-error"],
  ["book-status", "status-error"],
  ["book-rating", "rating-error"],
];

fields.forEach(([fieldId, errorId]) => {
  const field = document.getElementById(fieldId);

  field.addEventListener("input", () => {
    document.getElementById(errorId).textContent = "";
    document.getElementById("form-error").textContent = "";
  });

  field.addEventListener("change", () => {
    document.getElementById(errorId).textContent = "";
    document.getElementById("form-error").textContent = "";
  });
});

document.getElementById("books-list").addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-book]");
  if (editButton) {
    const selectedBook = books.find((book) => String(book.id) === editButton.dataset.editBook);
    if (selectedBook) openBookForm(selectedBook);
    return;
  }

  const deleteButton = event.target.closest("[data-delete-book]");
  if (!deleteButton || !window.confirm("Are you sure you want to delete this book?")) return;

  try {
    const { deleteBook } = await import("../services/bookService.js");
    await deleteBook(deleteButton.dataset.deleteBook);

    books = books.filter((book) => String(book.id) !== deleteButton.dataset.deleteBook);
    renderBooks(books);
    updateStatistics(books);

    if (books.length === 0) {
      showBooksMessage("No books yet. Your library is empty.");
    } else {
      document.getElementById("books-message").classList.add("hidden");
    }

    showSuccessMessage("Book deleted successfully!");
  } catch (error) {
    console.error("Book deletion error:", error);
    showBooksMessage(`Unable to delete the book. ${error.message} Please try again.`, true);
  }
});

formPanel.addEventListener("click", (event) => {
  if (event.target === formPanel) closeBookForm();
});

bookForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearValidation();
  if (!validateBook()) return;

  const bookToSave = {
    title: document.getElementById("book-title").value.trim(),
    author: document.getElementById("book-author").value.trim(),
    status: document.getElementById("book-status").value,
    rating: Number(document.getElementById("book-rating").value),
  };

  const saveButton = document.getElementById("save-book-button");
  saveButton.disabled = true;
  document.getElementById("form-error").textContent = "";
  try {
    const bookService = await import("../services/bookService.js");
    const successMessage = editingBookId !== null ? "Book updated successfully!" : "Book added successfully!";

    if (editingBookId !== null) {
      await bookService.updateBook(editingBookId, bookToSave);
    } else {
      await bookService.addBook(bookToSave);
    }

    closeBookForm();
    await loadBooks();
    showSuccessMessage(successMessage);
  } catch (error) {
    document.getElementById("form-error").textContent = `Unable to save the book. ${error.message} Please try again.`;
  } finally {
    saveButton.disabled = false;
  }
});

loadBooks(true);
