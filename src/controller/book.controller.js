const bookService = require('../services/book.service');
const { success, error } = require('../utils/responseBuilder');

const listBooks = async (req, res, next) => {
  try {
    const books = await bookService.getAllBooks();
    return success.ok(res, 'Books retrieved', books);
  } catch (err) {
    return next(err);
  }
};

const createBook = async (req, res, next) => {
  try {
    const { title, author, publishedYear } = req.body;
    if (!title || !author) {
      return error.validation(res, 'title and author are required');
    }
    const book = await bookService.createBook({ title, author, publishedYear });
    return success.created(res, 'Book created', book);
  } catch (err) {
    return next(err);
  }
};

const seedBooks = async (req, res, next) => {
  try {
    const force = req.query.force === 'true' || req.query.force === '1';
    const result = await bookService.seedBooks({ force });
    const message = result.seeded ? 'Sample books seeded' : result.message;
    return success.ok(res, message, result);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listBooks,
  createBook,
  seedBooks,
};