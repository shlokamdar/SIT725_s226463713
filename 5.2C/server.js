const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const booksRoute = require('./routes/books.routes');

const PORT = 3000;

mongoose.connect('mongodb://localhost:27017/booksDB');

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err.message);
});

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/api/books', booksRoute);

app.use((err, req, res, next) => {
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
