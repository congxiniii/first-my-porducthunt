-- ============================================================
-- LaunchPad MVP — Database Schema
-- ============================================================

-- Enable pgcrypto for gen_random_uuid() used in seed
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id          BIGSERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  tagline     VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  website_url TEXT NOT NULL,
  icon_url    TEXT,
  launch_date DATE NOT NULL DEFAULT CURRENT_DATE,
  votes_count INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CHECK constraints for data integrity
ALTER TABLE products ADD CONSTRAINT chk_name_len
  CHECK (char_length(name) BETWEEN 1 AND 100);
ALTER TABLE products ADD CONSTRAINT chk_tagline_len
  CHECK (char_length(tagline) BETWEEN 1 AND 200);
ALTER TABLE products ADD CONSTRAINT chk_votes_non_negative
  CHECK (votes_count >= 0);
ALTER TABLE products ADD CONSTRAINT chk_website_url_format
  CHECK (website_url ~ '^https?://');

-- Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read products" ON products
  FOR SELECT USING (true);
CREATE POLICY "Anyone can insert products" ON products
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read votes" ON votes
  FOR SELECT USING (true);
-- votes INSERT is handled by SECURITY DEFINER RPC only

CREATE INDEX IF NOT EXISTS idx_products_launch_date_votes
  ON products (launch_date DESC, votes_count DESC);

CREATE INDEX IF NOT EXISTS idx_products_launch_date
  ON products (launch_date DESC, id DESC);

-- Votes table
CREATE TABLE IF NOT EXISTS votes (
  id          BIGSERIAL PRIMARY KEY,
  product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  visitor_id  VARCHAR(64) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, visitor_id)
);

CREATE INDEX IF NOT EXISTS idx_votes_product_id
  ON votes (product_id);

CREATE INDEX IF NOT EXISTS idx_votes_visitor_id
  ON votes (visitor_id);
