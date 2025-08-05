const express = require('express');
const app = express();
const { Pool } = require('pg');
const axios = require('axios');
const methodOverride = require('method-override');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'booknotes',
  password: '45645600',
  port: 5432
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Home Page - Show All Books
app.get('/', async (req, res) => {
  const sort = req.query.sort || 'date_read DESC';
  const result = await pool.query(`SELECT * FROM books ORDER BY ${sort}`);
  res.render('index', { books: result.rows });
});

// Add Book - Form
app.get('/books/new', (req, res) => {
  res.render('add');
});

// Add Book - Submit
app.post('/books', async (req, res) => {
  const { title, author, rating, review, date_read } = req.body;

  // Get cover image using OpenLibrary Covers API
  const coverUrl = `https://covers.openlibrary.org/b/title/${encodeURIComponent(title)}-M.jpg`;

  await pool.query(
    'INSERT INTO books (title, author, rating, review, date_read, cover_url) VALUES ($1, $2, $3, $4, $5, $6)',
    [title, author, rating, review, date_read, coverUrl]
  );

  res.redirect('/');
});

// Edit Book - Form
app.get('/books/:id/edit', async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('SELECT * FROM books WHERE id = $1', [id]);
  res.render('edit', { book: result.rows[0] });
});

// Update Book
app.put('/books/:id', async (req, res) => {
  const { id } = req.params;
  const { title, author, rating, review, date_read, cover_url } = req.body;

  await pool.query(
    'UPDATE books SET title=$1, author=$2, rating=$3, review=$4, date_read=$5, cover_url=$6 WHERE id=$7',
    [title, author, rating, review, date_read, cover_url, id]
  );

  res.redirect('/');
});

// Delete Book
app.delete('/books/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM books WHERE id = $1', [id]);
  res.redirect('/');
});

// Server
app.listen(3000, () => {
  console.log('✅ Server is running on http://localhost:3000');
});

