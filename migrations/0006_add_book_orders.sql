-- Book orders collected from the order form on the Resources page
-- (/resources#order-form). Each of the three "Order this book" buttons
-- links here and preselects its book.

CREATE TABLE IF NOT EXISTS book_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT,
  message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_book_orders_email ON book_orders(email);
