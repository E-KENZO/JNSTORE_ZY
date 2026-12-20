export interface Game {
  id: string;
  title: string;
  slug: string;
  description: string;
  image_url: string;
  category: string;
  requires_player_id: boolean;
  player_id_label: string;
  sort_order: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  game_id: string;
  name: string;
  price: number;
  original_price: number | null;
  currency_label: string;
  amount_label: string;
  bonus_label: string;
  is_popular: boolean;
  is_best_value: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  button_label: string;
  button_link: string;
  sort_order: number;
  is_active: boolean;
}

export type OrderStatus =
  | 'pending'
  | 'awaiting_payment'
  | 'processing'
  | 'completed'
  | 'cancelled'
  | 'failed';

export interface TrackedOrder {
  order_code: string;
  status: OrderStatus;
  game_title: string;
  product_name: string;
  amount_label: string;
  price: number;
  payment_status: string | null;
  created_at: string;
}

export interface AdminOrder {
  id: string;
  order_code: string;
  game_title: string;
  product_name: string;
  amount_label: string;
  price: number;
  player_id: string;
  server_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  payment_method: string;
  status: OrderStatus;
  notes: string;
  created_at: string;
}

export interface OrderDraft {
  productId: string;
  gameTitle: string;
  productName: string;
  amountLabel: string;
  price: number;
  gameSlug: string;
  gameImageUrl: string;
}

export interface SiteContent {
  hero_headline: string;
  hero_subheadline: string;
  support_email: string;
  footer_about: string;
}
