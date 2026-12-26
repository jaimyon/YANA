-- Track read/unread status for contact form submissions so the admin page
-- can manage them (mark read, delete) separately from Prayer Garden
-- moderation.

ALTER TABLE contact_messages ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0;
