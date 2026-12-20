/*
# Add secure order creation and public order tracking functions

1. New Functions
- `create_order(...)`: SECURITY DEFINER RPC used by the storefront checkout. Verifies the product exists and is active, derives the authoritative price, game title and amount label from the database (client-sent prices are ignored), inserts the order (status "awaiting_payment") and a payment record (status "submitted"), and returns the order snapshot. This prevents price tampering and avoids granting the public direct read access to order rows.
- `track_order(p_order_code text)`: SECURITY DEFINER RPC that returns ONLY non-sensitive order fields (code, status, game, product, amount label, price, created date) for the order-tracking page. Customer name/email/phone are deliberately excluded.

2. Security
- Both functions are SECURITY DEFINER with a locked search_path.
- EXECUTE is revoked from PUBLIC and granted explicitly to anon and authenticated (the storefront's only roles).
- No new grants on the underlying tables are needed for guests: orders stay unreadable publicly except through these narrow functions.

3. Important Notes
- Orders are never marked completed by these functions. Only an admin can advance payment/order status from the admin dashboard. No payment success is ever simulated.
*/

CREATE OR REPLACE FUNCTION create_order(
  p_product_id uuid,
  p_player_id text,
  p_server_id text,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_payment_method text
) RETURNS json AS $$
DECLARE
  v_product products;
  v_order orders;
BEGIN
  SELECT * INTO v_product FROM products WHERE id = p_product_id AND is_active;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found or unavailable';
  END IF;

  INSERT INTO orders (game_id, game_title, product_id, product_name, amount_label, price,
                      player_id, server_id, customer_name, customer_email, customer_phone,
                      payment_method, status)
  VALUES (
    v_product.game_id,
    (SELECT title FROM games WHERE id = v_product.game_id),
    v_product.id,
    v_product.name,
    v_product.amount_label,
    v_product.price,
    p_player_id,
    p_server_id,
    p_customer_name,
    p_customer_email,
    p_customer_phone,
    p_payment_method,
    'awaiting_payment'
  )
  RETURNING * INTO v_order;

  INSERT INTO payments (order_id, method, amount, status)
  VALUES (v_order.id, p_payment_method, v_product.price, 'submitted');

  RETURN json_build_object(
    'order_code', v_order.order_code,
    'status', v_order.status,
    'game_title', v_order.game_title,
    'product_name', v_order.product_name,
    'amount_label', v_order.amount_label,
    'price', v_order.price,
    'player_id', v_order.player_id,
    'server_id', v_order.server_id,
    'customer_name', v_order.customer_name,
    'payment_method', v_order.payment_method,
    'created_at', v_order.created_at
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION track_order(p_order_code text) RETURNS json AS $$
DECLARE
  v_order orders;
  v_payment_status text;
BEGIN
  SELECT * INTO v_order FROM orders WHERE order_code = upper(trim(p_order_code));
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT status INTO v_payment_status FROM payments WHERE order_id = v_order.id
  ORDER BY created_at DESC LIMIT 1;

  RETURN json_build_object(
    'order_code', v_order.order_code,
    'status', v_order.status,
    'game_title', v_order.game_title,
    'product_name', v_order.product_name,
    'amount_label', v_order.amount_label,
    'price', v_order.price,
    'payment_status', v_payment_status,
    'created_at', v_order.created_at
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

REVOKE EXECUTE ON FUNCTION create_order(uuid, text, text, text, text, text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION track_order(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION create_order(uuid, text, text, text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION track_order(text) TO anon, authenticated;
