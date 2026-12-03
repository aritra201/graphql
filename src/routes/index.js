const express = require('express');
const bookRoutes = require('./book.routes');
const attachGraphQL = require('./graphql.routes');

const router = express.Router();

router.use('/books', bookRoutes);

const setupRoutes = async () => {
  await attachGraphQL(router);
};

module.exports = { router, setupRoutes };