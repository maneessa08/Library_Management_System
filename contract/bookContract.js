const fs = require('fs');

const ledgerPath = './ledger/ledger.json';

// READ LEDGER
function readLedger() {
    const data = fs.readFileSync(ledgerPath);
    return JSON.parse(data);
}

// WRITE LEDGER
function writeLedger(data) {
    fs.writeFileSync(ledgerPath, JSON.stringify(data, null, 2));
}

// =============================
// CREATE BOOK
// =============================
function createBook(bookID, title, author) {

    let ledger = readLedger();

    // CHECK IF BOOK EXISTS
    const existingBook = ledger.find(book => book.bookID === bookID);

    if (existingBook) {
        console.log("Book already exists!");
        return;
    }

    const newBook = {
        bookID,
        title,
        author,
        status: "Available",
        createdAt: new Date().toISOString()
    };

    ledger.push(newBook);

    writeLedger(ledger);

    console.log("Book created successfully!");
}

// =============================
// READ BOOK
// =============================
function readBook(bookID) {

    let ledger = readLedger();

    const book = ledger.find(book => book.bookID === bookID);

    if (!book) {
        console.log("Book not found!");
        return;
    }

    console.log(book);
}

module.exports = {
    createBook,
    readBook
};