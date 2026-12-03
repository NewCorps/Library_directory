
// ======================================
// LIBRARY BOOK DIRECTORY
// ======================================

// GET HTML ELEMENTS

const bookContainer = document.getElementById("bookContainer");
const bookModal = document.getElementById("bookModal");
const bookForm = document.getElementById("bookForm");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

const totalBooks = document.getElementById("totalBooks");
const availableBooks = document.getElementById("availableBooks");
const borrowedBooks = document.getElementById("borrowedBooks");

const resultCount = document.getElementById("resultCount");
const emptyMessage = document.getElementById("emptyMessage");


// ======================================
// DATABASE (LOCAL STORAGE)
// ======================================

const STORAGE_KEY = "library_books";

const sampleBooks = [
    {
        id: 1,
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        isbn: "9780743273565",
        category: "Fiction",
        year: 1925,
        status: "Available"
    },
    {
        id: 2,
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        isbn: "9780262046305",
        category: "Technology",
        year: 2022,
        status: "Borrowed"
    },
    {
        id: 3,
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        isbn: "9780553380163",
        category: "Science",
        year: 1988,
        status: "Available"
    }
];

let books = [];

try {
    const savedBooks = localStorage.getItem(STORAGE_KEY);

    books = savedBooks === null
        ? sampleBooks
        : JSON.parse(savedBooks);

    if (!Array.isArray(books)) {
        throw new Error("Invalid book data.");
    }

} catch (error) {
    alert("Unable to load saved library data. Sample records loaded.");
    books = sampleBooks;
}


// ======================================
// SAVE DATA
// ======================================

function saveBooks() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(books)
        );
    } catch (error) {
        alert("Unable to save data. Check your browser storage.");
        return false;
    }

    return true;
}


// ======================================
// DISPLAY BOOKS
// ======================================

function displayBooks() {

    bookContainer.replaceChildren();

    const keyword = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredBooks = books.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(keyword) ||
            book.author.toLowerCase().includes(keyword) ||
            book.isbn.toLowerCase().includes(keyword);

        const matchesCategory =
            selectedCategory === "" ||
            book.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    filteredBooks.forEach(book => {

        const card = document.createElement("div");
        card.className = "book-card";

        const icon = document.createElement("div");
        icon.className = "book-icon";
        icon.textContent = "📖";

        const title = document.createElement("h3");
        title.textContent = book.title;

        const info = document.createElement("div");
        info.className = "book-info";

        const author = document.createElement("p");
        author.textContent = "Author: " + book.author;

        const isbn = document.createElement("p");
        isbn.textContent = "ISBN: " + book.isbn;

        const category = document.createElement("p");
        category.textContent = "Category: " + book.category;

        const year = document.createElement("p");
        year.textContent = "Year: " + book.year;

        info.append(author, isbn, category, year);

        const status = document.createElement("span");
        status.className = "status " +
            (book.status === "Available" ? "available" : "borrowed");

        status.textContent = book.status;

        const buttons = document.createElement("div");
        buttons.className = "card-buttons";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            editBook(book.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteBook(book.id);
        });

        buttons.append(editButton, deleteButton);

        card.append(icon, title, info, status, buttons);

        bookContainer.appendChild(card);

    });

    // UPDATE EMPTY MESSAGE

    emptyMessage.hidden = filteredBooks.length !== 0;

    // UPDATE RESULT COUNT

    resultCount.textContent =
        filteredBooks.length + " books found";

    // UPDATE DASHBOARD

    updateDashboard();
}


// ======================================
// DASHBOARD
// ======================================

function updateDashboard() {

    totalBooks.textContent = books.length;

    availableBooks.textContent =
        books.filter(book => book.status === "Available").length;

    borrowedBooks.textContent =
        books.filter(book => book.status === "Borrowed").length;

}


// ======================================
// OPEN MODAL
// ======================================

function openModal() {

    bookForm.reset();

    document.getElementById("bookId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add New Book";

    bookModal.hidden = false;

}


// ======================================
// CLOSE MODAL
// ======================================

function closeModal() {

    bookModal.hidden = true;

    bookForm.reset();

}


// ======================================
// ADD / UPDATE BOOK
// ======================================

bookForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById("bookId").value;

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const isbn = document.getElementById("isbn").value.trim();
    const category = document.getElementById("category").value;
    const year = Number(document.getElementById("year").value);
    const status = document.getElementById("status").value;

    if (!title || !author || !isbn || !category) {
        alert("Please complete all fields.");
        return;
    }

    if (!Number.isInteger(year) || year < 1000 || year > 9999) {
        alert("Please enter a valid publication year.");
        return;
    }

    // CHECK DUPLICATE ISBN

    const duplicate = books.some(book =>
        book.isbn.toLowerCase() === isbn.toLowerCase() &&
        String(book.id) !== id
    );

    if (duplicate) {
        alert("This ISBN already exists.");
        return;
    }

    const bookData = {
        id: id ? Number(id) : Date.now(),
        title: title,
        author: author,
        isbn: isbn,
        category: category,
        year: year,
        status: status
    };

    if (id) {

        // UPDATE

        books = books.map(book =>
            book.id === Number(id) ? bookData : book
        );

        alert("Book updated successfully!");

    } else {

        // CREATE

        books.push(bookData);

        alert("Book added successfully!");

    }

    if (!saveBooks()) {
        return;
    }

    displayBooks();
    closeModal();

});


// ======================================
// EDIT BOOK
// ======================================

function editBook(id) {

    const book = books.find(book => book.id === id);

    if (!book) {
        alert("Book not found.");
        return;
    }

    document.getElementById("bookId").value = book.id;
    document.getElementById("title").value = book.title;
    document.getElementById("author").value = book.author;
    document.getElementById("isbn").value = book.isbn;
    document.getElementById("category").value = book.category;
    document.getElementById("year").value = book.year;
    document.getElementById("status").value = book.status;

    document.getElementById("modalTitle").textContent =
        "Update Book";

    bookModal.hidden = false;

}


// ======================================
// DELETE BOOK
// ======================================

function deleteBook(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this book?"
    );

    if (!confirmDelete) {
        return;
    }

    const previousBooks = books;

    books = books.filter(book => book.id !== id);

    if (!saveBooks()) {
        books = previousBooks;
        return;
    }

    displayBooks();

    alert("Book deleted successfully!");

}


// ======================================
// EVENT LISTENERS
// ======================================

document.getElementById("addBookBtn")
    .addEventListener("click", openModal);

document.getElementById("closeModalBtn")
    .addEventListener("click", closeModal);

document.getElementById("cancelBtn")
    .addEventListener("click", closeModal);

searchInput.addEventListener("input", displayBooks);

categoryFilter.addEventListener("change", displayBooks);


// ======================================
// INITIALIZE APPLICATION
// ======================================

if (localStorage.getItem(STORAGE_KEY) === null) {
    saveBooks();
}

displayBooks();


