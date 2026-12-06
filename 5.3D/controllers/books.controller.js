const booksService = require('../services/books.service');

// Fields processed on writes - anything else is rejected with 400.
const ALLOWED_FIELDS = ['id', 'title', 'author', 'year', 'genre', 'summary', 'price'];
const CREATE_FIELDS = ALLOWED_FIELDS; // id required on create
const UPDATE_FIELDS = ALLOWED_FIELDS.filter((f) => f !== 'id'); // id is immutable - must not appear on update

function findUnexpectedFields(body, allowed) {
  return Object.keys(body || {}).filter((key) => !allowed.includes(key));
}

// Turns a Mongoose ValidationError / CastError / StrictModeError into a
// flat list of clear, field-by-field messages for the 400 response.
function formatValidationError(err) {
  if (err.name === 'ValidationError') {
    return Object.values(err.errors).map((e) => e.message);
  }
  if (err.name === 'CastError') {
    return [`'${err.path}' has an invalid value: ${err.value}`];
  }
  if (err.name === 'StrictModeError') {
    return [err.message];
  }
  return [err.message || 'Validation failed'];
}

// Controller: parses request, calls service, sets status + JSON, try/catch and next(err)
exports.getAllBooks = async (req, res, next) => {
  try {
    const books = await booksService.getAllBooks();
    res.status(200).json({
      statusCode: 200,
      data: books,
      message: 'Books retrieved successfully',
    });
  } catch (err) {
    next(err);
  }
};

exports.getBookById = async (req, res, next) => {
  try {
    const book = await booksService.getBookById(req.params.id);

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
    next(err);
  }
};

// POST /api/books - safe write (create)
// 201 Created | 409 Conflict (duplicate id) | 400 Bad Request (validation / unexpected fields)
exports.createBook = async (req, res, next) => {
  try {
    const body = req.body || {};

    const unexpected = findUnexpectedFields(body, CREATE_FIELDS);
    if (unexpected.length > 0) {
      return res.status(400).json({
        statusCode: 400,
        data: null,
        message: `Unexpected field(s) not allowed: ${unexpected.join(', ')}`,
      });
    }

    const book = await booksService.createBook(body);
    res.status(201).json({
      statusCode: 201,
      data: book,
      message: 'Book created successfully',
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        statusCode: 409,
        data: null,
        message: `Book with id '${req.body && req.body.id}' already exists`,
      });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'StrictModeError') {
      return res.status(400).json({
        statusCode: 400,
        data: null,
        message: 'Validation failed',
        errors: formatValidationError(err),
      });
    }
    next(err);
  }
};

// PUT /api/books/:id - safe write (update, full replace of the editable fields)
// 200 OK | 404 Not Found | 400 Bad Request (validation / unexpected fields / attempt to change id)
exports.updateBookById = async (req, res, next) => {
  try {
    const body = req.body || {};

    if (Object.prototype.hasOwnProperty.call(body, 'id')) {
      return res.status(400).json({
        statusCode: 400,
        data: null,
        message: 'id is immutable and cannot be changed via update',
      });
    }

    const unexpected = findUnexpectedFields(body, UPDATE_FIELDS);
    if (unexpected.length > 0) {
      return res.status(400).json({
        statusCode: 400,
        data: null,
        message: `Unexpected field(s) not allowed: ${unexpected.join(', ')}`,
      });
    }

    const updated = await booksService.updateBookById(req.params.id, body);

    if (!updated) {
      return res.status(404).json({
        statusCode: 404,
        data: null,
        message: `Book with id '${req.params.id}' not found`,
      });
    }

    res.status(200).json({
      statusCode: 200,
      data: updated,
      message: 'Book updated successfully',
    });
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'StrictModeError') {
      return res.status(400).json({
        statusCode: 400,
        data: null,
        message: 'Validation failed',
        errors: formatValidationError(err),
      });
    }
    next(err);
  }
};

// GET /api/integrity-check42 - student-ID marker / liveness probe
exports.integrityCheck = (req, res) => {
  res.status(204).end();
};
