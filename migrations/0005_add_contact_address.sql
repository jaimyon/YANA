-- Add an optional address field to contact_messages, collected on the
-- Contact Us page form right after the Email field.

ALTER TABLE contact_messages ADD COLUMN address TEXT;
