const { Book } = require('../model/init-models');

const SAMPLE_BOOKS = [
  { title: 'Notes on the Analytical Engine', author: 'Ada Lovelace', publishedYear: 1843 },
  { title: 'On Computable Numbers', author: 'Alan Turing', publishedYear: 1936 },
  { title: 'Computing Machinery and Intelligence', author: 'Alan Turing', publishedYear: 1950 },
];

const getAllBooks = async () => Book.findAll({ order: [['id', 'ASC']] });

const getBookById = async (id) => Book.findByPk(id);

const createBook = async ({ title, author, publishedYear }) =>
  Book.create({ title, author, publishedYear });

const seedBooks = async ({ force = false } = {}) => {
  const existing = await Book.count();
  if (existing > 0 && !force) {
    return { seeded: false, message: 'Books already exist. Use force=true to replace.', count: existing };
  }

  if (force) {
    await Book.destroy({ where: {}, truncate: true, restartIdentity: true });
  }

  const created = await Book.bulkCreate(SAMPLE_BOOKS);
  return { seeded: true, count: created.length, books: created };
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  seedBooks,
};