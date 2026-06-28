const contract = require('../contract/bookContract');

// CREATE BOOK
contract.createBook("B001", "Blockchain Basics", "Ali");

// READ BOOK
contract.readBook("B001");