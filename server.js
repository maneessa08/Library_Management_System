const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

const PORT = 3000;

// MIDDLEWARE
app.use(express.json());
app.use(express.static('public'));

// LEDGER PATH
const ledgerPath = path.join(__dirname, 'ledger', 'ledger.json');

// ==========================
// GET ALL BOOKS
// ==========================
app.get('/books', (req, res) => {

    let books = [];
    let data = '';

    try {
        data = fs.readFileSync(ledgerPath, 'utf8');
        books = data.trim() ? JSON.parse(data) : [];
    } catch (error) {
        books = [];
    }

    res.json(books);

});

// ==========================
// ADD BOOK
// ==========================
app.post('/addBook', (req, res) => {

    const { bookID, title, author } = req.body;

    const data = fs.readFileSync(ledgerPath);

    let books = JSON.parse(data);

    // VALIDATION
    if(!bookID || !title || !author){

        return res.json({
            message:'Please fill all fields!'
        });

    }

    // CHECK DUPLICATE
    const existingBook = books.find(
        book => book.bookID === bookID
    );

    if(existingBook){

        return res.json({
            message:'Book already exists!'
        });

    }

    // CREATE BOOK
    const newBook = {

        bookID,
        title,
        author,
        status:'Available',
        transactions:[],
        createdAt:new Date().toLocaleString()

    };

    books.push(newBook);

    fs.writeFileSync(
        ledgerPath,
        JSON.stringify(books, null, 2)
    );

    res.json({
        message:'Book added successfully!'
    });

});

// ==========================
// BORROW BOOK
// ==========================
app.post('/borrowBook', (req, res) => {

    const { bookID, borrowerName } = req.body;

    const data = fs.readFileSync(ledgerPath);

    let books = JSON.parse(data);

    const book = books.find(
        book => book.bookID === bookID
    );

    if(!book){

        return res.json({
            message:'Book not found!'
        });

    }

    // CHECK STATUS
    if(book.status === "Borrowed"){

        return res.json({
            message:'Book already borrowed!'
        });

    }

    // UPDATE BOOK
    book.status = 'Borrowed';

    // ADD TRANSACTION
    if(!book.transactions) book.transactions = [];
    book.transactions.push({
        action:'Borrowed',
        borrowerName:borrowerName,
        timestamp:new Date().toLocaleString()
    });

    fs.writeFileSync(
        ledgerPath,
        JSON.stringify(books, null, 2)
    );

    res.json({
        message:'Book borrowed successfully!'
    });

});

// ==========================
// RETURN BOOK
// ==========================
app.post('/returnBook', (req, res) => {

    const { bookID } = req.body;

    const data = fs.readFileSync(ledgerPath);

    let books = JSON.parse(data);

    const book = books.find(
        book => book.bookID === bookID
    );

    if(!book){

        return res.json({
            message:'Book not found!'
        });

    }

    // RETURN BOOK
    book.status = 'Available';

    // ADD TRANSACTION
    if(!book.transactions) book.transactions = [];
    book.transactions.push({
        action:'Returned',
        timestamp:new Date().toLocaleString()
    });

    fs.writeFileSync(
        ledgerPath,
        JSON.stringify(books, null, 2)
    );

    res.json({
        message:'Book returned successfully!'
    });

});

// ==========================
// UPDATE BOOK
// ==========================
app.put('/updateBook', (req, res) => {

    const { bookID, title, author } = req.body;

    const data = fs.readFileSync(ledgerPath);

    let books = JSON.parse(data);

    const book = books.find(
        book => book.bookID === bookID
    );

    if(!book){

        return res.json({
            message:'Book not found!'
        });

    }

    book.title = title;

    book.author = author;

    fs.writeFileSync(
        ledgerPath,
        JSON.stringify(books, null, 2)
    );

    res.json({
        message:'Book updated successfully!'
    });

});

// ==========================
// DELETE BOOK
// ==========================
app.delete('/deleteBook', (req, res) => {

    const { bookID } = req.body;

    const data = fs.readFileSync(ledgerPath);

    let books = JSON.parse(data);

    books = books.filter(
        book => book.bookID !== bookID
    );

    fs.writeFileSync(
        ledgerPath,
        JSON.stringify(books, null, 2)
    );

    res.json({
        message:'Book deleted successfully!'
    });

});

// START SERVER
app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});