-- Track fulfillment status for book orders so the admin page can manage
-- them (mark fulfilled/unfulfilled, delete) similar to contact messages.

ALTER TABLE book_orders ADD COLUMN is_fulfilled INTEGER NOT NULL DEFAULT 0;
