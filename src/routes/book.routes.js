const express = require('express');
const bookController = require('../controller/book.controller');

const router = express.Router();

router.get('/', bookController.listBooks);
router.post('/', bookController.createBook);
router.post('/seed', bookController.seedBooks);

module.exports = router;