const bookService = require('../services/book.service');

const resolvers = {
  Query: {
    books: () => bookService.getAllBooks(),
    book: (_parent, { id }) => bookService.getBookById(id),
  },
  Book: {
    id: (book) => String(book.id),
    createdAt: (book) => (book.createdAt ? book.createdAt.toISOString() : null),
    updatedAt: (book) => (book.updatedAt ? book.updatedAt.toISOString() : null),
  },
};

module.exports = resolvers;