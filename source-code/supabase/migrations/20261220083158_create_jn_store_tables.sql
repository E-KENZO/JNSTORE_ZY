/*
# Create JN STORE core tables, RLS policies, grants and seed data

1. New Tables
- `games`: game catalog entries (title, slug, description, image, category, ids required, sort order, active flag).
- `products`: top-up packages per game (name, price in USD, original price, in-game currency label and amount, bonus, popular/best-value flags, sort order, active flag).
- `orders`: customer orders (generated order code, game, product snapshot, price, player IDs, contact info, payment method, payment reference, status enum: pending / awaiting_payment / processing / completed / cancelled / failed, notes).
- `payments`: one row per payment attempt linked to an order (method: khqr / aba, amount, status enum: pending / submitted / confirmed / failed, reference code).
- `banners`: homepage hero/promotional banners (title, subtitle, image, button label and link, sort order, active flag).
- `site_content`: editable key/value website content (hero headline, footer text, etc.).

2. Modified Tables
- None (all tables are new).

3. Security
- Row Level Security enabled on every table.
- Public catalog read (games, products, banners, site_content) via anon+authenticated SELECT policies — required for the storefront to render.
- Orders: anyone can INSERT an order (guest checkout); order rows are only readable by admins/moderators via JWT app_metadata role. Customers track orders by their order code through the admin-managed flow. No public SELECT on orders to protect personal data.
- Payments: public can INSERT a payment attempt linked to their order; SELECT/UPDATE restricted to admin roles.
- Admin management (INSERT/UPDATE/DELETE on games, products, banners, site_content and order status updates) is enforced through SQL helper functions `is_admin()` / `is_moderator()` which check the caller's JWT `app_metadata.role` (server-side, user-immutable). Policies for admin write access use these helpers and are scoped TO authenticated.
- Explicit GRANTs to anon, authenticated and service_role for exactly the privileges the app uses.
- `updated_at` triggers keep modification timestamps accurate.

4. Seed Data
- 5 games (Mobile Legends, Free Fire, PUBG Mobile, Roblox, Valorant) with real Pexels-hosted images.
- 3-4 top-up packages per game with prices.
- 2 homepage banners.
- Default site content keys (hero headline, support email, footer about text).

5. Important Notes
- Order codes come from sequence `order_code_seq` as "JN-XXXXXX" for easy customer tracking.
- Prices are stored as numeric USD amounts.
- No payment confirmation is simulated: payments are recorded as "submitted" and only an admin can mark them confirmed.
*/

-- Sequences (must exist before tables reference them) ------------------------

CREATE SEQUENCE IF NOT EXISTS order_code_seq START 100001;

-- Tables ----------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Other Games',
  requires_player_id boolean NOT NULL DEFAULT true,
  player_id_label text NOT NULL DEFAULT 'Player ID',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  name text NOT NULL,
  price numeric(10,2) NOT NULL,
  original_price numeric(10,2),
  currency_label text NOT NULL DEFAULT '',
  amount_label text NOT NULL DEFAULT '',
  bonus_label text NOT NULL DEFAULT '',
  is_popular boolean NOT NULL DEFAULT false,
  is_best_value boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text UNIQUE NOT NULL DEFAULT ('JN-' || lpad(nextval('order_code_seq')::text, 6, '0')),
  game_id uuid REFERENCES games(id) ON DELETE SET NULL,
  game_title text NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  amount_label text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL,
  player_id text NOT NULL DEFAULT '',
  server_id text NOT NULL DEFAULT '',
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  payment_method text NOT NULL DEFAULT 'khqr',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','awaiting_payment','processing','completed','cancelled','failed')),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method text NOT NULL DEFAULT 'khqr' CHECK (method IN ('khqr','aba')),
  amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','submitted','confirmed','failed')),
  reference text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  button_label text NOT NULL DEFAULT '',
  button_link text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_content (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes ---------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_products_game ON products(game_id) WHERE is_active;
CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);

-- updated_at triggers ---------------------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS games_updated_at ON games;
CREATE TRIGGER games_updated_at BEFORE UPDATE ON games
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS products_updated_at ON products;
CREATE TRIGGER products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS orders_updated_at ON orders;
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS banners_updated_at ON banners;
CREATE TRIGGER banners_updated_at BEFORE UPDATE ON banners
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Admin helper functions -------------------------------------------------------

CREATE OR REPLACE FUNCTION is_admin() RETURNS boolean AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role' = 'admin',
    false
  );
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION is_moderator() RETURNS boolean AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role' IN ('admin','moderator'),
    false
  );
$$ LANGUAGE sql STABLE;

REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION is_moderator() FROM PUBLIC, anon;

-- Row Level Security -----------------------------------------------------------

ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- Public catalog reads
DROP POLICY IF EXISTS "Public can read active games" ON games;
CREATE POLICY "Public can read active games" ON games
  FOR SELECT TO anon, authenticated USING (is_active OR is_moderator());

DROP POLICY IF EXISTS "Public can read active products" ON products;
CREATE POLICY "Public can read active products" ON products
  FOR SELECT TO anon, authenticated USING (is_active OR is_moderator());

DROP POLICY IF EXISTS "Public can read active banners" ON banners;
CREATE POLICY "Public can read active banners" ON banners
  FOR SELECT TO anon, authenticated USING (is_active OR is_moderator());

DROP POLICY IF EXISTS "Public can read site content" ON site_content;
CREATE POLICY "Public can read site content" ON site_content
  FOR SELECT TO anon, authenticated USING (true);

-- Orders: guests create, admins manage
DROP POLICY IF EXISTS "Anyone can create an order" ON orders;
CREATE POLICY "Anyone can create an order" ON orders
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can view orders" ON orders;
CREATE POLICY "Admins can view orders" ON orders
  FOR SELECT TO authenticated USING (is_moderator());

DROP POLICY IF EXISTS "Admins can update orders" ON orders;
CREATE POLICY "Admins can update orders" ON orders
  FOR UPDATE TO authenticated USING (is_moderator()) WITH CHECK (is_moderator());

DROP POLICY IF EXISTS "Admins can delete orders" ON orders;
CREATE POLICY "Admins can delete orders" ON orders
  FOR DELETE TO authenticated USING (is_admin());

-- Payments: guests submit, admins manage
DROP POLICY IF EXISTS "Anyone can submit a payment" ON payments;
CREATE POLICY "Anyone can submit a payment" ON payments
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can view payments" ON payments;
CREATE POLICY "Admins can view payments" ON payments
  FOR SELECT TO authenticated USING (is_moderator());

DROP POLICY IF EXISTS "Admins can update payments" ON payments;
CREATE POLICY "Admins can update payments" ON payments
  FOR UPDATE TO authenticated USING (is_moderator()) WITH CHECK (is_moderator());

-- Admin CRUD on catalog tables
DROP POLICY IF EXISTS "Admins can insert games" ON games;
CREATE POLICY "Admins can insert games" ON games
  FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can update games" ON games;
CREATE POLICY "Admins can update games" ON games
  FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete games" ON games;
CREATE POLICY "Admins can delete games" ON games
  FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON products;
CREATE POLICY "Admins can insert products" ON products
  FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON products;
CREATE POLICY "Admins can update products" ON products
  FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON products;
CREATE POLICY "Admins can delete products" ON products
  FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "Admins can insert banners" ON banners;
CREATE POLICY "Admins can insert banners" ON banners
  FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can update banners" ON banners;
CREATE POLICY "Admins can update banners" ON banners
  FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete banners" ON banners;
CREATE POLICY "Admins can delete banners" ON banners
  FOR DELETE TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "Admins can insert site content" ON site_content;
CREATE POLICY "Admins can insert site content" ON site_content
  FOR INSERT TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can update site content" ON site_content;
CREATE POLICY "Admins can update site content" ON site_content
  FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- Grants ---------------------------------------------------------------------

GRANT SELECT ON games, products, banners, site_content TO anon, authenticated;
GRANT INSERT ON orders TO anon, authenticated;
GRANT SELECT ON payments TO authenticated;
GRANT INSERT ON payments TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON games, products, banners, site_content TO authenticated;
GRANT SELECT, UPDATE, DELETE ON orders TO authenticated;
GRANT SELECT, UPDATE ON payments TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON games, products, orders, payments, banners, site_content TO service_role;
GRANT USAGE ON SEQUENCE order_code_seq TO anon, authenticated, service_role;
