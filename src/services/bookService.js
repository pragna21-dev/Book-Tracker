const BOOKS_API_URL = "http://localhost:3000/books";

async function requestBookApi(url, options) {
  let response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new Error(`Could not reach the book API: ${error.message}`);
  }

  if (!response.ok) {
    throw new Error(`Book API request failed (${response.status} ${response.statusText})`);
  }

  if (response.status === 204) return null;

  try {
    return await response.json();
  } catch {
    throw new Error("Book API returned an invalid response.");
  }
}

export async function getBooks() {
  const books = await requestBookApi(BOOKS_API_URL);

  if (!Array.isArray(books)) {
    throw new Error("Book API returned an unexpected response.");
  }

  return books;
}

export async function addBook(book) {
  return requestBookApi(BOOKS_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(book),
  });
}

export async function updateBook(id, updatedData) {
  return requestBookApi(`${BOOKS_API_URL}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedData),
  });
}

export async function deleteBook(id) {
  await requestBookApi(`${BOOKS_API_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
