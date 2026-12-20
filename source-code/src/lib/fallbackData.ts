import type { Banner, Game, Product, SiteContent } from './types';

/**
 * Sample catalog used when the Supabase backend is not configured
 * (missing credentials) or unreachable. Mirrors the database seed data
 * so the storefront always renders.
 */

export const fallbackGames: Game[] = [
  {
    id: 'mlb-fallback',
    title: 'Mobile Legends',
    slug: 'mobile-legends',
    description:
      'Top up Mobile Legends diamonds instantly and safely. Choose your diamond package, enter your User ID, and receive your diamonds in minutes. Perfect for unlocking heroes, skins, and battle passes in the Land of Dawn.',
    image_url:
      'https://images.pexels.com/photos/7915286/pexels-photo-7915286.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: 'MOBA',
    requires_player_id: true,
    player_id_label: 'User ID (e.g. 123456789)',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'ff-fallback',
    title: 'Free Fire',
    slug: 'free-fire',
    description:
      'Get Free Fire diamonds at the best prices. Unlock exclusive bundles, characters, and Elite Pass with instant delivery straight to your account. Just enter your Player ID and pick a package.',
    image_url:
      'https://images.pexels.com/photos/9072376/pexels-photo-9072376.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: 'Battle Royale',
    requires_player_id: true,
    player_id_label: 'Player ID (e.g. 98765432)',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'pubg-fallback',
    title: 'PUBG Mobile',
    slug: 'pubg-mobile',
    description:
      'Recharge PUBG Mobile UC to grab Royale Passes, crates, and legendary outfits. Fast UC delivery with secure payment and 24/7 support. Enter your Character ID and top up in seconds.',
    image_url:
      'https://images.pexels.com/photos/4526481/pexels-photo-4526481.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: 'Battle Royale',
    requires_player_id: true,
    player_id_label: 'Character ID (e.g. 5123456789)',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'rbx-fallback',
    title: 'Roblox',
    slug: 'roblox',
    description:
      'Buy Robux for Roblox and enjoy avatar shop items, game passes, and premium perks. Enter your Roblox username and choose the Robux package that suits you.',
    image_url:
      'https://images.pexels.com/photos/228963/pexels-photo-228963.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: 'Sandbox',
    requires_player_id: true,
    player_id_label: 'Roblox Username',
    sort_order: 4,
    is_active: true,
  },
  {
    id: 'val-fallback',
    title: 'Valorant',
    slug: 'valorant',
    description:
      'Top up Valorant Points (VP) to unlock agents, weapon skins, and the latest battle pass. Enter your Riot ID and tagline, and receive VP quickly and securely.',
    image_url:
      'https://images.pexels.com/photos/5380584/pexels-photo-5380584.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: 'FPS',
    requires_player_id: true,
    player_id_label: 'Riot ID (e.g. name#tag)',
    sort_order: 5,
    is_active: true,
  },
];

type SeedProduct = [slug: string, name: string, price: number, original: number | null, currency: string, amount: string, bonus: string, popular: boolean, best: boolean];

const seedProducts: SeedProduct[] = [
  ['mobile-legends', '86 Diamonds', 0.97, 1.2, 'Diamonds', '86', '', false, false],
  ['mobile-legends', '172 Diamonds', 1.92, 2.4, 'Diamonds', '172', '+8 Bonus', false, false],
  ['mobile-legends', '257 Diamonds', 2.86, 3.6, 'Diamonds', '257', '+16 Bonus', true, false],
  ['mobile-legends', '706 Diamonds', 7.65, 9.6, 'Diamonds', '706', '+72 Bonus', false, true],
  ['free-fire', '100 Diamonds', 0.99, 1.25, 'Diamonds', '100', '', false, false],
  ['free-fire', '310 Diamonds', 2.95, 3.7, 'Diamonds', '310', '+31 Bonus', true, false],
  ['free-fire', '520 Diamonds', 4.85, 6.1, 'Diamonds', '520', '+52 Bonus', false, true],
  ['free-fire', '1080 Diamonds', 9.75, 12.2, 'Diamonds', '1080', '+108 Bonus', false, false],
  ['pubg-mobile', '60 UC', 0.95, 1.15, 'UC', '60', '', false, false],
  ['pubg-mobile', '325 UC', 4.75, 5.75, 'UC', '325', '+25 Bonus', true, false],
  ['pubg-mobile', '660 UC', 9.45, 11.5, 'UC', '660', '+60 Bonus', false, true],
  ['roblox', '80 Robux', 1.1, 1.35, 'Robux', '80', '', false, false],
  ['roblox', '400 Robux', 5.25, 6.5, 'Robux', '400', '+40 Bonus', true, false],
  ['roblox', '800 Robux', 10.25, 12.8, 'Robux', '800', '+80 Bonus', false, true],
  ['valorant', '475 VP', 4.9, 5.75, 'VP', '475', '', false, false],
  ['valorant', '1000 VP', 9.9, 11.5, 'VP', '1000', '+25 Bonus', true, false],
  ['valorant', '2050 VP', 19.75, 23.0, 'VP', '2050', '+100 Bonus', false, true],
];

export const fallbackProducts: Product[] = seedProducts.map(
  ([slug, name, price, original, currency, amount, bonus, popular, best], i) => {
    const game = fallbackGames.find((g) => g.slug === slug)!;
    return {
      id: `prod-fallback-${i}`,
      game_id: game.id,
      name,
      price,
      original_price: original,
      currency_label: currency,
      amount_label: amount,
      bonus_label: bonus,
      is_popular: popular,
      is_best_value: best,
      sort_order: (i % 4) + 1,
      is_active: true,
    };
  }
);

export const fallbackBanners: Banner[] = [
  {
    id: 'banner-fallback-1',
    title: 'Top Up Your Favorite Games',
    subtitle:
      'Instant delivery, best prices, and trusted service for gamers across Cambodia and beyond.',
    image_url:
      'https://images.pexels.com/photos/9072216/pexels-photo-9072216.jpeg?auto=compress&cs=tinysrgb&w=1600',
    button_label: 'Browse Games',
    button_link: '/games',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'banner-fallback-2',
    title: 'Weekly Diamond Flash Sale',
    subtitle:
      'Save up to 20% on selected Mobile Legends and Free Fire diamond packages this week only.',
    image_url:
      'https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=1600',
    button_label: 'See Offers',
    button_link: '/games',
    sort_order: 2,
    is_active: true,
  },
];

export const fallbackContent: SiteContent = {
  hero_headline: 'Top up your favorite games in seconds',
  hero_subheadline:
    'Instant delivery, secure payment, and the best prices on Mobile Legends, Free Fire, PUBG Mobile, Roblox and more.',
  support_email: 'support@jnstore.gg',
  footer_about:
    'JN STORE is the trusted destination for game top-ups. Instant delivery, secure payments, and 24/7 support for gamers everywhere.',
};
