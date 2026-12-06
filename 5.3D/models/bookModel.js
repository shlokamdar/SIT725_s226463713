const mongoose = require('mongoose');

const CURRENT_YEAR = new Date().getFullYear();

const ALLOWED_GENRES = [
  'Science Fiction',
  'Classic',
  'Historical Fiction',
  'Fantasy',
  'Fiction',
  'Non-Fiction',
  'Mystery',
  'Romance',
  'Horror',
  'Biography',
];

function isValidPriceString(v) {
  if (v === null || v === undefined) return false;
  const s = v.toString();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return false;
  const num = parseFloat(s);
  return num >= 0 && num <= 100000;
}

const BookSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'id is required'],
      unique: true,
      index: true,
      trim: true,
      immutable: true, // defence-in-depth; the controller also rejects id changes explicitly
      match: [/^[a-z0-9_-]{1,20}$/i, 'id must be 1-20 characters: letters, numbers, "_" or "-" only'],
    },
    title: {
      type: String,
      required: [true, 'title is required'],
      trim: true,
      minlength: [1, 'title cannot be empty'],
      maxlength: [200, 'title cannot exceed 200 characters'],
    },
    author: {
      type: String,
      required: [true, 'author is required'],
      trim: true,
      minlength: [1, 'author cannot be empty'],
      maxlength: [150, 'author cannot exceed 150 characters'],
    },
    year: {
      type: Number,
      required: [true, 'year is required'],
      validate: {
        validator: Number.isInteger,
        message: 'year must be a whole number',
      },
      min: [1450, 'year must be 1450 or later (era of printed books)'],
      max: [CURRENT_YEAR, `year cannot be in the future (max ${CURRENT_YEAR})`],
    },
    genre: {
      type: String,
      required: [true, 'genre is required'],
      trim: true,
      enum: {
        values: ALLOWED_GENRES,
        message: `genre must be one of: ${ALLOWED_GENRES.join(', ')}`,
      },
    },
    summary: {
      type: String,
      required: [true, 'summary is required'],
      trim: true,
      minlength: [20, 'summary must be at least 20 characters (no stub summaries)'],
      maxlength: [1000, 'summary cannot exceed 1000 characters'],
    },
    price: {
      type: mongoose.Schema.Types.Decimal128,
      required: [true, 'price is required'],
      get: (v) => (v ? v.toString() : v),
      validate: {
        validator: isValidPriceString,
        message: (props) =>
          `price must be a non-negative AUD amount up to 100000 with at most 2 decimal places, got '${props.value}'`,
      },
    },
  },
  {
    strict: 'throw', // belt-and-braces: any field not declared above throws, even if the controller's own check were bypassed
    toJSON: {
      getters: true,
      virtuals: false,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { getters: true, virtuals: false },
  }
);

module.exports = mongoose.model('Book', BookSchema);
