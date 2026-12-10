const booksService = require('../services/books.service');
const { calculateDiscountedPrice } = require('../utils/priceCalculator');

// GET /api/books
function getAllBooks(req, res) {
  const data = booksService.getAllBooks();
  res.status(200).json({ statusCode: 200, data });
}

// GET /api/books/:id  
function getBookById(req, res) {
  const book = booksService.getBookById(req.params.id);
  if (!book) {
    return res.status(404).json({ statusCode: 404, message: 'Book not found' });
  }
  return res.status(200).json({ statusCode: 200, data: book });
}

// GET /api/books/:id/discount?percent=10 
function getBookDiscountedPrice(req, res) {
  const book = booksService.getBookById(req.params.id);
  if (!book) {
    return res.status(404).json({ statusCode: 404, message: 'Book not found' });
  }

  const percent = Number(req.query.percent);
  try {
    const discountedPrice = calculateDiscountedPrice(book.price, percent);
    return res.status(200).json({
      statusCode: 200,
      data: { id: book.id, title: book.title, originalPrice: book.price, discountedPrice },
    });
  } catch (err) {
    return res.status(400).json({ statusCode: 400, message: err.message });
  }
}

module.exports = { getAllBooks, getBookById, getBookDiscountedPrice };
