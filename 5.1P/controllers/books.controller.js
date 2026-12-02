const booksService = require('../services/books.service');

exports.getAllBooks = (req, res) => {
  try {
    const books = booksService.getAllBooks();
    res.status(200).json({
      statusCode: 200,
      data: books,
      message: 'Books retrieved successfully',
    });
  } catch (err) {
    res.status(500).json({
      statusCode: 500,
      data: null,
      message: 'Error retrieving books',
    });
  }
};

exports.getBookById = (req, res) => {
  try {
    const book = booksService.getBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        statusCode: 404,
        data: null,
        message: `Book with id '${req.params.id}' not found`,
      });
    }

    res.status(200).json({
      statusCode: 200,
      data: book,
      message: 'Book retrieved successfully',
    });
  } catch (err) {
    res.status(500).json({
      statusCode: 500,
      data: null,
      message: 'Error retrieving book',
    });
  }
};
