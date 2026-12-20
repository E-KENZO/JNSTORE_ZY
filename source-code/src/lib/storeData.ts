import { supabase, isSupabaseConfigured } from './supabase';
import {
  fallbackGames,
  fallbackProducts,
  fallbackBanners,
  fallbackContent,
} from './fallbackData';
import type { Banner, Game, Product, SiteContent, TrackedOrder } from './types';

export interface HomeData {
  games: Game[];
  banners: Banner[];
  content: SiteContent;
  live: boolean;
}

function contentFromRows(rows: { key: string; value: string }[]): SiteContent {
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { ...fallbackContent, ...map } as SiteContent;
}

export async function fetchHomeData(): Promise<HomeData> {
  if (isSupabaseConfigured) {
    try {
      const [gamesRes, bannersRes, contentRes] = await Promise.all([
        supabase.from('games').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('banners').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('site_content').select('key, value'),
      ]);
      if (gamesRes.error) throw gamesRes.error;
      if (bannersRes.error) throw bannersRes.error;
      if (contentRes.error) throw contentRes.error;
      return {
        games: gamesRes.data.length ? gamesRes.data : fallbackGames,
        banners: bannersRes.data.length ? bannersRes.data : fallbackBanners,
        content: contentFromRows(contentRes.data),
        live: true,
      };
    } catch (e) {
      console.warn('Catalog unavailable, using sample data:', e);
    }
  }
  return {
    games: fallbackGames,
    banners: fallbackBanners,
    content: fallbackContent,
    live: false,
  };
}

export async function fetchActiveGames(): Promise<{ games: Game[]; live: boolean }> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('games')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');
      if (error) throw error;
      if (data.length) return { games: data, live: true };
    } catch (e) {
      console.warn('Games unavailable, using sample data:', e);
    }
  }
  return { games: fallbackGames, live: false };
}

export async function fetchGameBySlug(
  slug: string
): Promise<{ game: Game; products: Product[]; live: boolean } | null> {
  if (isSupabaseConfigured) {
    try {
      const { data: game, error: gErr } = await supabase
        .from('games')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();
      if (gErr) throw gErr;
      if (game) {
        const { data: products, error: pErr } = await supabase
          .from('products')
          .select('*')
          .eq('game_id', game.id)
          .eq('is_active', true)
          .order('sort_order');
        if (pErr) throw pErr;
        return { game, products, live: true };
      }
    } catch (e) {
      console.warn('Game lookup failed, using sample data:', e);
    }
  }
  const game = fallbackGames.find((g) => g.slug === slug);
  if (!game) return null;
  return {
    game,
    products: fallbackProducts.filter((p) => p.game_id === game.id),
    live: false,
  };
}

export interface SubmitOrderInput {
  productId: string;
  playerId: string;
  serverId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'khqr' | 'aba';
}

export interface OrderSnapshot {
  order_code: string;
  status: string;
  game_title: string;
  product_name: string;
  amount_label: string;
  price: number;
  player_id: string;
  server_id: string;
  customer_name: string;
  payment_method: string;
  created_at: string;
}

const LOCAL_ORDERS_KEY = 'jn_local_orders';

function saveLocalOrder(snapshot: OrderSnapshot) {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    const orders: OrderSnapshot[] = raw ? JSON.parse(raw) : [];
    orders.push(snapshot);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // storage unavailable — order simply won't be trackable locally
  }
}

function findLocalOrder(code: string): TrackedOrder | null {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    const orders: OrderSnapshot[] = raw ? JSON.parse(raw) : [];
    const match = orders.find((o) => o.order_code === code);
    if (!match) return null;
    return {
      order_code: match.order_code,
      status: match.status as TrackedOrder['status'],
      game_title: match.game_title,
      product_name: match.product_name,
      amount_label: match.amount_label,
      price: match.price,
      payment_status: 'submitted',
      created_at: match.created_at,
    };
  } catch {
    return null;
  }
}

export async function submitOrder(
  input: SubmitOrderInput
): Promise<{ ok: true; data: OrderSnapshot } | { ok: false; error: string }> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.rpc('create_order', {
        p_product_id: input.productId,
        p_player_id: input.playerId,
        p_server_id: input.serverId,
        p_customer_name: input.customerName,
        p_customer_email: input.customerEmail,
        p_customer_phone: input.customerPhone,
        p_payment_method: input.paymentMethod,
      });
      if (error) throw error;
      return { ok: true, data: data as OrderSnapshot };
    } catch (e) {
      console.warn('Order submission failed, storing locally:', e);
    }
  }

  // Fallback: build the order from the sample catalog and keep it in
  // localStorage so the tracking page can find it. No payment is taken.
  const product =
    fallbackProducts.find((p) => p.id === input.productId) ??
    (!input.productId.startsWith('prod-fallback')
      ? undefined
      : fallbackProducts.find((p) => p.id === input.productId));
  if (!product) {
    return { ok: false, error: 'This package is no longer available. Please pick another.' };
  }
  const game = fallbackGames.find((g) => g.id === product.game_id)!;
  const snapshot: OrderSnapshot = {
    order_code: `JN-${Math.floor(100000 + Math.random() * 900000)}`,
    status: 'awaiting_payment',
    game_title: game.title,
    product_name: product.name,
    amount_label: product.amount_label,
    price: product.price,
    player_id: input.playerId,
    server_id: input.serverId,
    customer_name: input.customerName,
    payment_method: input.paymentMethod,
    created_at: new Date().toISOString(),
  };
  saveLocalOrder(snapshot);
  return { ok: true, data: snapshot };
}

export async function trackOrder(code: string): Promise<TrackedOrder | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.rpc('track_order', {
        p_order_code: code,
      });
      if (error) throw error;
      if (data) return data as TrackedOrder;
    } catch (e) {
      console.warn('Order lookup failed, checking local orders:', e);
    }
  }
  return findLocalOrder(code.toUpperCase());
}
