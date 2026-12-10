const books = [
  { id: 'b1', title: 'The Three-Body Problem', author: 'Liu Cixin', price: 24.99 },
  { id: 'b2', title: 'Jane Eyre', author: 'Charlotte Bronte', price: 12.5 },
  { id: 'b3', title: 'Pride and Prejudice', author: 'Jane Austen', price: 9.99 },
  { id: 'b4', title: 'The English Patient', author: 'Michael Ondaatje', price: 15.75 },
  { id: 'b5', title: 'Small Gods', author: 'Terry Pratchett', price: 11.0 },
];

function getAllBooks() {
  return books;
}

function getBookById(id) {
  return books.find((b) => b.id === id) || null;
}

module.exports = { getAllBooks, getBookById };
