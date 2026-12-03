const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Book = sequelize.define(
    'Book',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      author: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      publishedYear: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: 'books',
      underscored: true,
    }
  );

  return Book;
};