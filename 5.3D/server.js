const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const booksRoute = require('./routes/books.routes');
const booksController = require('./controllers/books.controller');

const PORT = 3000;

// 1. Connect to MongoDB (hardcoded URI, localhost, same DB name used by scripts/seed.js)
mongoose.connect('mongodb://localhost:27017/booksDB');

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err.message);
});

// 2. App + middleware
const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 3. Mount the books route
app.use('/api/books', booksRoute);

// Student ID marker / integrity check 
app.get('/api/integrity-check42', booksController.integrityCheck);

// 4. Error handler (controllers forward unexpected errors here via next(err))
app.use((err, req, res, next) => {
  // Malformed JSON body (from express.json()) is a client error, not a server error.
  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      statusCode: 400,
      data: null,
      message: 'Request body is not valid JSON',
    });
  }

  console.error(err);
  res.status(500).json({
    statusCode: 500,
    data: null,
    message: 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
