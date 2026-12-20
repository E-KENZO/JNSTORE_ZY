/*
# Seed JN STORE catalog data

1. Seed Data
- `games`: 5 games (Mobile Legends, Free Fire, PUBG Mobile, Roblox, Valorant) with Pexels-hosted cover images, descriptions and categories.
- `products`: 3-4 top-up packages per game with USD prices, labels, and popular/best-value flags.
- `banners`: 2 active homepage banners.
- `site_content`: default editable content keys (hero headline, subheadline, support email, footer text).

2. Important Notes
- Seeds are idempotent: games are matched by slug, site_content by key, banners only inserted when the table is empty.
- Products are inserted only if their game has no products yet, so re-running never duplicates.
- Images are Pexels URLs referenced directly (never downloaded).
*/

-- Games ------------------------------------------------------------------------

INSERT INTO games (title, slug, description, image_url, category, requires_player_id, player_id_label, sort_order) VALUES
  ('Mobile Legends', 'mobile-legends',
   'Top up Mobile Legends diamonds instantly and safely. Choose your diamond package, enter your User ID, and receive your diamonds in minutes. Perfect for unlocking heroes, skins, and battle passes in the Land of Dawn.',
   'https://images.pexels.com/photos/7915437/pexels-photo-7915437.jpeg?auto=compress&cs=tinysrgb&w=1200',
   'MOBA', true, 'User ID (e.g. 123456789)', 1),
  ('Free Fire', 'free-fire',
   'Get Free Fire diamonds at the best prices. Unlock exclusive bundles, characters, and Elite Pass with instant delivery straight to your account. Just enter your Player ID and pick a package.',
   'https://images.pexels.com/photos/33664634/pexels-photo-33664634.jpeg?auto=compress&cs=tinysrgb&w=1200',
   'Battle Royale', true, 'Player ID (e.g. 98765432)', 2),
  ('PUBG Mobile', 'pubg-mobile',
   'Recharge PUBG Mobile UC to grab Royale Passes, crates, and legendary outfits. Fast UC delivery with secure payment and 24/7 support. Enter your Character ID and top up in seconds.',
   'https://images.pexels.com/photos/9012590/pexels-photo-9012590.jpeg?auto=compress&cs=tinysrgb&w=1200',
   'Battle Royale', true, 'Character ID (e.g. 5123456789)', 3),
  ('Roblox', 'roblox',
   'Buy Robux for Roblox and enjoy avatar shop items, game passes, and premium perks. Enter your Roblox username and choose the Robux package that suits you.',
   'https://images.pexels.com/photos/1312076/pexels-photo-1312076.jpeg?auto=compress&cs=tinysrgb&w=1200',
   'Sandbox', true, 'Roblox Username', 4),
  ('Valorant', 'valorant',
   'Top up Valorant Points (VP) to unlock agents, weapon skins, and the latest battle pass. Enter your Riot ID and tagline, and receive VP quickly and securely.',
   'https://images.pexels.com/photos/1179156/pexels-photo-1179156.jpeg?auto=compress&cs=tinysrgb&w=1200',
   'FPS', true, 'Riot ID (e.g. name#tag)', 5)
ON CONFLICT (slug) DO NOTHING;

-- Products (only when a game has none yet) ---------------------------------------

INSERT INTO products (game_id, name, price, original_price, currency_label, amount_label, bonus_label, is_popular, is_best_value, sort_order)
SELECT g.id, v.name, v.price, v.original_price, v.currency_label, v.amount_label, v.bonus_label, v.is_popular, v.is_best_value, v.sort_order
FROM games g
JOIN (VALUES
  ('mobile-legends', '86 Diamonds', 0.97, 1.20, 'Diamonds', '86', '', false, false, 1),
  ('mobile-legends', '172 Diamonds', 1.92, 2.40, 'Diamonds', '172', '+8 Bonus', false, false, 2),
  ('mobile-legends', '257 Diamonds', 2.86, 3.60, 'Diamonds', '257', '+16 Bonus', true, false, 3),
  ('mobile-legends', '706 Diamonds', 7.65, 9.60, 'Diamonds', '706', '+72 Bonus', false, true, 4),
  ('free-fire', '100 Diamonds', 0.99, 1.25, 'Diamonds', '100', '', false, false, 1),
  ('free-fire', '310 Diamonds', 2.95, 3.70, 'Diamonds', '310', '+31 Bonus', true, false, 2),
  ('free-fire', '520 Diamonds', 4.85, 6.10, 'Diamonds', '520', '+52 Bonus', false, true, 3),
  ('free-fire', '1080 Diamonds', 9.75, 12.20, 'Diamonds', '1080', '+108 Bonus', false, false, 4),
  ('pubg-mobile', '60 UC', 0.95, 1.15, 'UC', '60', '', false, false, 1),
  ('pubg-mobile', '325 UC', 4.75, 5.75, 'UC', '325', '+25 Bonus', true, false, 2),
  ('pubg-mobile', '660 UC', 9.45, 11.50, 'UC', '660', '+60 Bonus', false, true, 3),
  ('roblox', '80 Robux', 1.10, 1.35, 'Robux', '80', '', false, false, 1),
  ('roblox', '400 Robux', 5.25, 6.50, 'Robux', '400', '+40 Bonus', true, false, 2),
  ('roblox', '800 Robux', 10.25, 12.80, 'Robux', '800', '+80 Bonus', false, true, 3),
  ('valorant', '475 VP', 4.90, 5.75, 'VP', '475', '', false, false, 1),
  ('valorant', '1000 VP', 9.90, 11.50, 'VP', '1000', '+25 Bonus', true, false, 2),
  ('valorant', '2050 VP', 19.75, 23.00, 'VP', '2050', '+100 Bonus', false, true, 3)
) AS v(slug, name, price, original_price, currency_label, amount_label, bonus_label, is_popular, is_best_value, sort_order)
ON v.slug = g.slug
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.game_id = g.id);

-- Banners ------------------------------------------------------------------------

INSERT INTO banners (title, subtitle, image_url, button_label, button_link, sort_order)
SELECT * FROM (VALUES
  ('Top Up Your Favorite Games', 'Instant delivery, best prices, and trusted service for gamers across Cambodia and beyond.',
   'https://images.pexels.com/photos/33664634/pexels-photo-33664634.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'Browse Games', '/games', 1),
  ('Weekly Diamond Flash Sale', 'Save up to 20% on selected Mobile Legends and Free Fire diamond packages this week only.',
   'https://images.pexels.com/photos/1179156/pexels-photo-1179156.jpeg?auto=compress&cs=tinysrgb&w=1600',
   'See Offers', '/games', 2)
) AS b(title, subtitle, image_url, button_label, button_link, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM banners);

-- Site content ---------------------------------------------------------------------

INSERT INTO site_content (key, value) VALUES
  ('hero_headline', 'Top up your favorite games in seconds'),
  ('hero_subheadline', 'Instant delivery, secure payment, and the best prices on Mobile Legends, Free Fire, PUBG Mobile, Roblox and more.'),
  ('support_email', 'support@jnstore.gg'),
  ('footer_about', 'JN STORE is the trusted destination for game top-ups. Instant delivery, secure payments, and 24/7 support for gamers everywhere.')
ON CONFLICT (key) DO NOTHING;
