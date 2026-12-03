const { sequelize } = require('../config/db_conn');
const defineBook = require('./schema/book.schema');

const Book = defineBook(sequelize);

module.exports = {
  Book,
};