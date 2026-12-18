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
  bookList.innerHTML = bookItems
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

function updateStatistics(bookItems) {
  const counts = { "To Read": 0, Reading: 0, Finished: 0 };
  bookItems.forEach((book) => {
    if (counts[book.status] !== undefined) counts[book.status] += 1;
  });
  document.getElementById("stat-total").textContent = bookItems.length;
  document.getElementById("stat-to-read").textContent = counts["To Read"];
  document.getElementById("stat-reading").textContent = counts.Reading;
  document.getElementById("stat-finished").textContent = counts.Finished;
  const ratings = bookItems.filter((book) => book.status === "Finished" && Number(book.rating) > 0).map((book) => Number(book.rating));
  document.getElementById("stat-average").textContent = ratings.length ? (ratings.reduce((total, rating) => total + rating, 0) / ratings.length).toFixed(1) : "0.0";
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
