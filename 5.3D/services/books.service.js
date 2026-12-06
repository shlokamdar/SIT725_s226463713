const Book = require('../models/bookModel');
async function getAllBooks() {
  const docs = await Book.find({});
  return docs.map((doc) => doc.toJSON());
}

async function getBookById(id) {
  const doc = await Book.findOne({ id });
  return doc ? doc.toJSON() : null;
}

async function createBook(data) {
  const doc = await Book.create(data);
  return doc.toJSON();
}

async function updateBookById(id, data) {
  const doc = await Book.findOne({ id });
  if (!doc) return null;

  Object.assign(doc, data);
  await doc.save(); 

  return doc.toJSON();
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBookById,
};
