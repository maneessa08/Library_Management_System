// =======================
// GLOBAL DATA
// =======================
let allBooks = [];

// =======================
// LOAD RECORDS PAGE
// =======================
window.onload = function(){

    const recordPage = document.getElementById("bookList");

    if(recordPage){
        loadBooks().then(() => {
            initializeFilters();
        });
    }

};

// =======================
// INITIALIZE FILTERS
// =======================
function initializeFilters(){
    
    // Add event listeners for filters
    document.getElementById('filterTitle').addEventListener('input', applyFilters);
    document.getElementById('filterAuthor').addEventListener('change', applyFilters);
    document.getElementById('filterStatus').addEventListener('change', applyFilters);
    document.getElementById('sortBy').addEventListener('change', applyFilters);
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
    
    // Populate author dropdown
    populateAuthorDropdown();
}

// =======================
// POPULATE AUTHOR DROPDOWN
// =======================
function populateAuthorDropdown(){
    const authorSelect = document.getElementById('filterAuthor');
    const authors = [...new Set(allBooks.map(book => book.author))];
    authors.sort();
    
    authors.forEach(author => {
        const option = document.createElement('option');
        option.value = author;
        option.textContent = author;
        authorSelect.appendChild(option);
    });
}

// =======================
// APPLY FILTERS
// =======================
function applyFilters(){
    const titleFilter = document.getElementById('filterTitle').value.toLowerCase();
    const authorFilter = document.getElementById('filterAuthor').value;
    const statusFilter = document.getElementById('filterStatus').value;
    const sortBy = document.getElementById('sortBy').value;
    
    let filteredBooks = allBooks.filter(book => {
        const matchTitle = book.title.toLowerCase().includes(titleFilter);
        const matchAuthor = authorFilter === '' || book.author === authorFilter;
        const matchStatus = statusFilter === '' || book.status === statusFilter;
        
        return matchTitle && matchAuthor && matchStatus;
    });
    
    // Apply sorting
    filteredBooks = sortBooks(filteredBooks, sortBy);
    
    // Render filtered books
    renderBooks(filteredBooks);
}

// =======================
// SORT BOOKS
// =======================
function sortBooks(books, sortBy){
    const booksCopy = [...books];
    
    switch(sortBy){
        case 'title-asc':
            return booksCopy.sort((a, b) => a.title.localeCompare(b.title));
        case 'title-desc':
            return booksCopy.sort((a, b) => b.title.localeCompare(a.title));
        case 'author-asc':
            return booksCopy.sort((a, b) => a.author.localeCompare(b.author));
        case 'date-newest':
            return booksCopy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        case 'date-oldest':
            return booksCopy.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        default:
            return booksCopy;
    }
}

// =======================
// RESET FILTERS
// =======================
function resetFilters(){
    document.getElementById('filterTitle').value = '';
    document.getElementById('filterAuthor').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('sortBy').value = 'title-asc';
    applyFilters();
}

// =======================
// CREATE BOOK
// =======================
async function createBook(){

    const bookID = document.getElementById("bookID").value.trim();

    const title = document.getElementById("title").value.trim();

    const author = document.getElementById("author").value.trim();

    if(bookID === "" || title === "" || author === ""){

        alert("Please fill all fields!");

        return;

    }

    const response = await fetch('/addBook', {

        method:'POST',

        headers:{
            'Content-Type':'application/json'
        },

        body:JSON.stringify({
            bookID,
            title,
            author
        })

    });

    const result = await response.json();

    alert(result.message);

}

// =======================
// BORROW BOOK
// =======================
async function borrowBook(){

    const bookID = document.getElementById("borrowID").value.trim();

    const borrowerName = document.getElementById("borrowerName").value.trim();

    if(bookID === "" || borrowerName === ""){

        alert("Please fill all fields!");

        return;

    }

    const response = await fetch('/borrowBook', {

        method:'POST',

        headers:{
            'Content-Type':'application/json'
        },

        body:JSON.stringify({
            bookID,
            borrowerName
        })

    });

    const result = await response.json();

    alert(result.message);

}

// =======================
// RETURN BOOK
// =======================
async function returnBook(){

    const bookID = document.getElementById("returnID").value.trim();

    if(bookID === ""){

        alert("Please enter Book ID!");

        return;

    }

    const response = await fetch('/returnBook', {

        method:'POST',

        headers:{
            'Content-Type':'application/json'
        },

        body:JSON.stringify({
            bookID
        })

    });

    const result = await response.json();

    alert(result.message);

}

// =======================
// UPDATE BOOK
// =======================
async function updateBook(){

    const bookID = document.getElementById("updateID").value.trim();

    const title = document.getElementById("updateTitle").value.trim();

    const author = document.getElementById("updateAuthor").value.trim();

    if(bookID === "" || title === "" || author === ""){

        alert("Please fill all fields!");

        return;

    }

    const response = await fetch('/updateBook', {

        method:'PUT',

        headers:{
            'Content-Type':'application/json'
        },

        body:JSON.stringify({
            bookID,
            title,
            author
        })

    });

    const result = await response.json();

    alert(result.message);

}

// =======================
// DELETE BOOK
// =======================
async function deleteBook(){

    const bookID = document.getElementById("deleteID").value.trim();

    if(bookID === ""){

        alert("Please enter Book ID!");

        return;

    }

    const response = await fetch('/deleteBook', {

        method:'DELETE',

        headers:{
            'Content-Type':'application/json'
        },

        body:JSON.stringify({
            bookID
        })

    });

    const result = await response.json();

    alert(result.message);

}

// =======================
// LOAD BOOKS
// =======================
async function loadBooks(){

    const response = await fetch('/books');

    allBooks = await response.json();
    
    // Apply default sorting
    applyFilters();

}

// =======================
// RENDER BOOKS
// =======================
function renderBooks(books){
    
    const bookList = document.getElementById("bookList");
    bookList.innerHTML = "";

    if(books.length === 0){
        bookList.innerHTML = "<p style='text-align:center; color:#999; padding:30px;'>No books found matching your filters.</p>";
        return;
    }

    books.forEach(book => {

        let color = "#28a745";

        if(book.status === "Borrowed"){
            color = "#ff9800";
        }

        let transactionHistory = "";
        if(book.transactions && book.transactions.length > 0){
            transactionHistory = `<div class='transaction-list' id='transactions-${book.bookID}' style='display:none;'><strong>Transaction History:</strong><ul>`;
            book.transactions.forEach(transaction => {
                transactionHistory += `<li>${transaction.action}${transaction.borrowerName ? ' by ' + transaction.borrowerName : ''} - ${transaction.timestamp}</li>`;
            });
            transactionHistory += "</ul></div>";
        }

        bookList.innerHTML += `

        <div class="book-card" data-book-id="${book.bookID}">

            <h3 class="book-title" data-book-id="${book.bookID}">▶ ${book.title}</h3>

            <p><strong>Book ID:</strong> ${book.bookID}</p>

            <p><strong>Author:</strong> ${book.author}</p>

            <p><strong>Created At:</strong> ${book.createdAt}</p>

            <span class="status" style="background:${color}">
                ${book.status}
            </span>

            ${transactionHistory}

        </div>

        `;

    });

    // Add click event listeners to book titles
    document.querySelectorAll('.book-title').forEach(title => {
        title.addEventListener('click', function(){
            const bookId = this.dataset.bookId;
            const transactionDiv = document.getElementById(`transactions-${bookId}`);
            
            // Only toggle if transactions exist
            if(transactionDiv){
                const isHidden = transactionDiv.style.display === 'none';
                transactionDiv.style.display = isHidden ? 'block' : 'none';
                
                // Toggle arrow direction
                if(this.textContent.includes('▶')){
                    this.textContent = this.textContent.replace('▶', '▼');
                } else {
                    this.textContent = this.textContent.replace('▼', '▶');
                }
            }
        });
    });

}