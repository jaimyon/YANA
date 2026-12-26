-- Restructure book_orders to support ordering more than one book title in
-- a single order, plus the computed total amount for the whole order.
-- No real production orders existed yet when this migration was written
-- (book_orders was brand new), so the table is safely recreated rather
-- than migrated column-by-column.

DROP TABLE IF EXISTS book_orders;

CREATE TABLE book_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  items TEXT NOT NULL, -- JSON array of { book, quantity, price }
  total_amount REAL NOT NULL DEFAULT 0,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT,
  message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_book_orders_email ON book_orders(email);
