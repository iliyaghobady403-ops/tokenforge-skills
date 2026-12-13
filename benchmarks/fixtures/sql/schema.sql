CREATE TABLE users (
  id bigserial PRIMARY KEY,
  region_0 text,
  meta_1 integer,
  kind_2 integer,
  status_3 numeric(12,2),
  name_4 text,
  amount_5 numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX users_created_at_idx ON users (created_at);
COMMENT ON TABLE users IS 'Owned by the growth team';

CREATE TABLE accounts (
  id bigserial PRIMARY KEY,
  amount_0 integer,
  name_1 timestamptz,
  region_2 timestamptz,
  name_3 integer,
  code_4 boolean DEFAULT false,
  source_5 integer,
  kind_6 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX accounts_created_at_idx ON accounts (created_at);

CREATE TABLE sessions (
  id bigserial PRIMARY KEY,
  code_0 text,
  amount_1 integer,
  kind_2 numeric(12,2),
  label_3 timestamptz,
  status_4 boolean DEFAULT false,
  qty_5 integer,
  code_6 jsonb,
  notes_7 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_created_at_idx ON sessions (created_at);

CREATE TABLE products (
  id bigserial PRIMARY KEY,
  team_id bigint,
  qty_0 integer,
  region_1 integer,
  code_2 boolean DEFAULT false,
  name_3 text,
  code_4 integer,
  region_5 text,
  status_6 boolean DEFAULT false,
  meta_7 timestamptz,
  source_8 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_created_at_idx ON products (created_at);
COMMENT ON TABLE products IS 'Owned by the finance team';

CREATE TABLE categories (
  id bigserial PRIMARY KEY,
  feature_flag_id bigint,
  notes_0 integer,
  meta_1 boolean DEFAULT false,
  kind_2 boolean DEFAULT false,
  qty_3 text,
  amount_4 text,
  notes_5 jsonb,
  name_6 boolean DEFAULT false,
  qty_7 text,
  amount_8 boolean DEFAULT false,
  region_9 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX categories_created_at_idx ON categories (created_at);

CREATE TABLE product_categories (
  id bigserial PRIMARY KEY,
  payment_id bigint,
  meta_0 timestamptz,
  source_1 boolean DEFAULT false,
  status_2 boolean DEFAULT false,
  qty_3 text,
  status_4 timestamptz,
  amount_5 boolean DEFAULT false,
  meta_6 boolean DEFAULT false,
  code_7 numeric(12,2),
  amount_8 boolean DEFAULT false,
  region_9 numeric(12,2),
  label_10 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX product_categories_created_at_idx ON product_categories (created_at);

CREATE TABLE inventory (
  id bigserial PRIMARY KEY,
  purchase_order_line_id bigint,
  source_0 numeric(12,2),
  source_1 numeric(12,2),
  status_2 boolean DEFAULT false,
  region_3 text,
  notes_4 timestamptz,
  label_5 text,
  status_6 timestamptz,
  label_7 text,
  amount_8 numeric(12,2),
  notes_9 jsonb,
  source_10 text,
  code_11 numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX inventory_created_at_idx ON inventory (created_at);
COMMENT ON TABLE inventory IS 'Owned by the commerce team';

CREATE TABLE warehouses (
  id bigserial PRIMARY KEY,
  tag_id bigint,
  region_0 jsonb,
  status_1 jsonb,
  code_2 jsonb,
  qty_3 boolean DEFAULT false,
  source_4 text,
  notes_5 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX warehouses_created_at_idx ON warehouses (created_at);

CREATE TABLE orders (
  id bigserial PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id),
  status_0 integer,
  meta_1 jsonb,
  qty_2 text,
  status_3 jsonb,
  status_4 timestamptz,
  code_5 boolean DEFAULT false,
  meta_6 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_created_at_idx ON orders (created_at);

CREATE TABLE order_items (
  id bigserial PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id bigint NOT NULL REFERENCES products(id),
  name_0 numeric(12,2),
  qty_1 integer,
  region_2 integer,
  status_3 timestamptz,
  source_4 text,
  notes_5 timestamptz,
  amount_6 timestamptz,
  meta_7 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_items_created_at_idx ON order_items (created_at);
COMMENT ON TABLE order_items IS 'Owned by the growth team';

CREATE TABLE payments (
  id bigserial PRIMARY KEY,
  media_id bigint,
  label_0 integer,
  source_1 text,
  amount_2 timestamptz,
  label_3 numeric(12,2),
  region_4 timestamptz,
  status_5 jsonb,
  name_6 text,
  region_7 text,
  name_8 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_created_at_idx ON payments (created_at);

CREATE TABLE refunds (
  id bigserial PRIMARY KEY,
  cart_id bigint,
  amount_0 text,
  label_1 text,
  label_2 text,
  meta_3 boolean DEFAULT false,
  amount_4 numeric(12,2),
  amount_5 text,
  amount_6 boolean DEFAULT false,
  name_7 integer,
  region_8 text,
  name_9 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX refunds_created_at_idx ON refunds (created_at);

CREATE TABLE shipments (
  id bigserial PRIMARY KEY,
  invoice_line_id bigint,
  qty_0 numeric(12,2),
  qty_1 numeric(12,2),
  meta_2 integer,
  notes_3 numeric(12,2),
  label_4 boolean DEFAULT false,
  source_5 numeric(12,2),
  region_6 jsonb,
  amount_7 boolean DEFAULT false,
  notes_8 timestamptz,
  kind_9 jsonb,
  source_10 jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shipments_created_at_idx ON shipments (created_at);
COMMENT ON TABLE shipments IS 'Owned by the finance team';

CREATE TABLE carriers (
  id bigserial PRIMARY KEY,
  supplier_id bigint,
  source_0 boolean DEFAULT false,
  qty_1 text,
  notes_2 jsonb,
  notes_3 integer,
  kind_4 integer,
  amount_5 boolean DEFAULT false,
  status_6 numeric(12,2),
  meta_7 jsonb,
  name_8 text,
  kind_9 timestamptz,
  label_10 timestamptz,
  code_11 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX carriers_created_at_idx ON carriers (created_at);

CREATE TABLE addresses (
  id bigserial PRIMARY KEY,
  categorie_id bigint,
  meta_0 text,
  code_1 numeric(12,2),
  notes_2 boolean DEFAULT false,
  qty_3 integer,
  notes_4 timestamptz,
  notes_5 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX addresses_created_at_idx ON addresses (created_at);

CREATE TABLE coupons (
  id bigserial PRIMARY KEY,
  product_tag_id bigint,
  source_0 boolean DEFAULT false,
  meta_1 jsonb,
  name_2 text,
  notes_3 text,
  source_4 timestamptz,
  qty_5 timestamptz,
  kind_6 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX coupons_created_at_idx ON coupons (created_at);
COMMENT ON TABLE coupons IS 'Owned by the finance team';

CREATE TABLE coupon_redemptions (
  id bigserial PRIMARY KEY,
  product_id bigint,
  amount_0 numeric(12,2),
  status_1 numeric(12,2),
  status_2 boolean DEFAULT false,
  region_3 timestamptz,
  kind_4 text,
  kind_5 numeric(12,2),
  source_6 text,
  code_7 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX coupon_redemptions_created_at_idx ON coupon_redemptions (created_at);

CREATE TABLE reviews (
  id bigserial PRIMARY KEY,
  loyalty_point_id bigint,
  qty_0 jsonb,
  source_1 boolean DEFAULT false,
  label_2 timestamptz,
  name_3 timestamptz,
  region_4 integer,
  notes_5 text,
  meta_6 text,
  meta_7 timestamptz,
  kind_8 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reviews_created_at_idx ON reviews (created_at);

CREATE TABLE review_votes (
  id bigserial PRIMARY KEY,
  warehouse_id bigint,
  meta_0 jsonb,
  status_1 text,
  meta_2 jsonb,
  label_3 text,
  source_4 boolean DEFAULT false,
  region_5 timestamptz,
  meta_6 timestamptz,
  label_7 timestamptz,
  meta_8 boolean DEFAULT false,
  code_9 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX review_votes_created_at_idx ON review_votes (created_at);
COMMENT ON TABLE review_votes IS 'Owned by the finance team';

CREATE TABLE wishlists (
  id bigserial PRIMARY KEY,
  gift_card_id bigint,
  meta_0 timestamptz,
  label_1 boolean DEFAULT false,
  source_2 numeric(12,2),
  qty_3 jsonb,
  amount_4 numeric(12,2),
  label_5 text,
  status_6 numeric(12,2),
  qty_7 integer,
  source_8 integer,
  region_9 timestamptz,
  source_10 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX wishlists_created_at_idx ON wishlists (created_at);

CREATE TABLE carts (
  id bigserial PRIMARY KEY,
  notification_id bigint,
  qty_0 timestamptz,
  notes_1 text,
  code_2 text,
  label_3 boolean DEFAULT false,
  meta_4 jsonb,
  meta_5 timestamptz,
  status_6 text,
  source_7 timestamptz,
  kind_8 timestamptz,
  notes_9 timestamptz,
  source_10 boolean DEFAULT false,
  meta_11 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX carts_created_at_idx ON carts (created_at);

CREATE TABLE cart_items (
  id bigserial PRIMARY KEY,
  webhook_deliverie_id bigint,
  name_0 timestamptz,
  region_1 text,
  region_2 boolean DEFAULT false,
  amount_3 timestamptz,
  notes_4 text,
  meta_5 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cart_items_created_at_idx ON cart_items (created_at);
COMMENT ON TABLE cart_items IS 'Owned by the platform team';

CREATE TABLE audit_log (
  id bigserial PRIMARY KEY,
  session_id bigint,
  region_0 boolean DEFAULT false,
  qty_1 integer,
  kind_2 numeric(12,2),
  kind_3 timestamptz,
  region_4 integer,
  amount_5 timestamptz,
  source_6 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_created_at_idx ON audit_log (created_at);

CREATE TABLE feature_flags (
  id bigserial PRIMARY KEY,
  cart_item_id bigint,
  amount_0 timestamptz,
  name_1 numeric(12,2),
  qty_2 timestamptz,
  name_3 timestamptz,
  region_4 numeric(12,2),
  name_5 timestamptz,
  kind_6 boolean DEFAULT false,
  kind_7 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX feature_flags_created_at_idx ON feature_flags (created_at);

CREATE TABLE webhooks (
  id bigserial PRIMARY KEY,
  cart_item_id bigint,
  label_0 text,
  kind_1 numeric(12,2),
  name_2 jsonb,
  name_3 boolean DEFAULT false,
  code_4 integer,
  source_5 boolean DEFAULT false,
  code_6 integer,
  notes_7 integer,
  code_8 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX webhooks_created_at_idx ON webhooks (created_at);
COMMENT ON TABLE webhooks IS 'Owned by the growth team';

CREATE TABLE webhook_deliveries (
  id bigserial PRIMARY KEY,
  webhook_deliverie_id bigint,
  amount_0 boolean DEFAULT false,
  amount_1 text,
  notes_2 timestamptz,
  name_3 timestamptz,
  qty_4 text,
  amount_5 timestamptz,
  notes_6 boolean DEFAULT false,
  name_7 boolean DEFAULT false,
  qty_8 numeric(12,2),
  region_9 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX webhook_deliveries_created_at_idx ON webhook_deliveries (created_at);

CREATE TABLE api_keys (
  id bigserial PRIMARY KEY,
  purchase_order_id bigint,
  status_0 jsonb,
  qty_1 timestamptz,
  name_2 timestamptz,
  notes_3 jsonb,
  region_4 integer,
  name_5 integer,
  name_6 boolean DEFAULT false,
  name_7 jsonb,
  source_8 jsonb,
  kind_9 integer,
  meta_10 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX api_keys_created_at_idx ON api_keys (created_at);

CREATE TABLE teams (
  id bigserial PRIMARY KEY,
  exchange_rate_id bigint,
  qty_0 text,
  amount_1 numeric(12,2),
  meta_2 jsonb,
  notes_3 jsonb,
  qty_4 boolean DEFAULT false,
  meta_5 timestamptz,
  source_6 integer,
  status_7 numeric(12,2),
  status_8 boolean DEFAULT false,
  notes_9 text,
  notes_10 jsonb,
  kind_11 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX teams_created_at_idx ON teams (created_at);
COMMENT ON TABLE teams IS 'Owned by the commerce team';

CREATE TABLE team_members (
  id bigserial PRIMARY KEY,
  product_id bigint,
  region_0 timestamptz,
  label_1 numeric(12,2),
  code_2 text,
  name_3 text,
  name_4 integer,
  code_5 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX team_members_created_at_idx ON team_members (created_at);

CREATE TABLE invoices (
  id bigserial PRIMARY KEY,
  team_member_id bigint,
  kind_0 numeric(12,2),
  source_1 text,
  notes_2 boolean DEFAULT false,
  status_3 timestamptz,
  label_4 text,
  source_5 timestamptz,
  source_6 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX invoices_created_at_idx ON invoices (created_at);

CREATE TABLE invoice_lines (
  id bigserial PRIMARY KEY,
  coupon_redemption_id bigint,
  label_0 jsonb,
  meta_1 numeric(12,2),
  qty_2 timestamptz,
  amount_3 text,
  kind_4 text,
  qty_5 jsonb,
  notes_6 text,
  kind_7 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX invoice_lines_created_at_idx ON invoice_lines (created_at);
COMMENT ON TABLE invoice_lines IS 'Owned by the platform team';

CREATE TABLE tax_rates (
  id bigserial PRIMARY KEY,
  audit_log_id bigint,
  amount_0 jsonb,
  meta_1 numeric(12,2),
  region_2 text,
  label_3 numeric(12,2),
  notes_4 integer,
  qty_5 text,
  region_6 numeric(12,2),
  label_7 integer,
  status_8 jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tax_rates_created_at_idx ON tax_rates (created_at);

CREATE TABLE currencies (
  id bigserial PRIMARY KEY,
  return_item_id bigint,
  qty_0 text,
  kind_1 timestamptz,
  status_2 jsonb,
  kind_3 timestamptz,
  name_4 integer,
  amount_5 integer,
  qty_6 timestamptz,
  amount_7 numeric(12,2),
  label_8 numeric(12,2),
  kind_9 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX currencies_created_at_idx ON currencies (created_at);

CREATE TABLE exchange_rates (
  id bigserial PRIMARY KEY,
  cart_item_id bigint,
  name_0 numeric(12,2),
  notes_1 integer,
  amount_2 text,
  region_3 timestamptz,
  amount_4 numeric(12,2),
  name_5 integer,
  notes_6 integer,
  notes_7 text,
  status_8 jsonb,
  region_9 timestamptz,
  code_10 numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX exchange_rates_created_at_idx ON exchange_rates (created_at);
COMMENT ON TABLE exchange_rates IS 'Owned by the platform team';

CREATE TABLE notifications (
  id bigserial PRIMARY KEY,
  cart_item_id bigint,
  code_0 jsonb,
  source_1 boolean DEFAULT false,
  code_2 numeric(12,2),
  notes_3 timestamptz,
  label_4 integer,
  region_5 text,
  label_6 jsonb,
  name_7 text,
  meta_8 text,
  amount_9 numeric(12,2),
  code_10 text,
  amount_11 numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_created_at_idx ON notifications (created_at);

CREATE TABLE email_templates (
  id bigserial PRIMARY KEY,
  cart_id bigint,
  status_0 text,
  meta_1 integer,
  name_2 timestamptz,
  code_3 boolean DEFAULT false,
  source_4 boolean DEFAULT false,
  label_5 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX email_templates_created_at_idx ON email_templates (created_at);

CREATE TABLE jobs (
  id bigserial PRIMARY KEY,
  product_tag_id bigint,
  qty_0 jsonb,
  kind_1 numeric(12,2),
  source_2 boolean DEFAULT false,
  name_3 numeric(12,2),
  label_4 text,
  amount_5 jsonb,
  name_6 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX jobs_created_at_idx ON jobs (created_at);
COMMENT ON TABLE jobs IS 'Owned by the commerce team';

CREATE TABLE job_runs (
  id bigserial PRIMARY KEY,
  addresse_id bigint,
  notes_0 jsonb,
  code_1 text,
  name_2 text,
  label_3 numeric(12,2),
  status_4 timestamptz,
  region_5 integer,
  code_6 numeric(12,2),
  name_7 integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX job_runs_created_at_idx ON job_runs (created_at);

CREATE TABLE search_index (
  id bigserial PRIMARY KEY,
  refund_id bigint,
  status_0 jsonb,
  notes_1 timestamptz,
  name_2 numeric(12,2),
  amount_3 text,
  name_4 timestamptz,
  notes_5 text,
  code_6 integer,
  qty_7 timestamptz,
  code_8 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX search_index_created_at_idx ON search_index (created_at);

CREATE TABLE tags (
  id bigserial PRIMARY KEY,
  review_id bigint,
  meta_0 text,
  code_1 numeric(12,2),
  code_2 boolean DEFAULT false,
  name_3 text,
  label_4 numeric(12,2),
  region_5 timestamptz,
  meta_6 numeric(12,2),
  name_7 jsonb,
  status_8 numeric(12,2),
  qty_9 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tags_created_at_idx ON tags (created_at);
COMMENT ON TABLE tags IS 'Owned by the platform team';

CREATE TABLE product_tags (
  id bigserial PRIMARY KEY,
  return_id bigint,
  code_0 boolean DEFAULT false,
  name_1 boolean DEFAULT false,
  region_2 text,
  notes_3 boolean DEFAULT false,
  status_4 text,
  label_5 boolean DEFAULT false,
  name_6 boolean DEFAULT false,
  status_7 boolean DEFAULT false,
  notes_8 boolean DEFAULT false,
  source_9 numeric(12,2),
  label_10 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX product_tags_created_at_idx ON product_tags (created_at);

CREATE TABLE media (
  id bigserial PRIMARY KEY,
  email_template_id bigint,
  notes_0 timestamptz,
  source_1 boolean DEFAULT false,
  label_2 boolean DEFAULT false,
  notes_3 jsonb,
  kind_4 jsonb,
  code_5 timestamptz,
  name_6 text,
  region_7 boolean DEFAULT false,
  label_8 jsonb,
  label_9 integer,
  qty_10 numeric(12,2),
  notes_11 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_created_at_idx ON media (created_at);

CREATE TABLE price_history (
  id bigserial PRIMARY KEY,
  refund_id bigint,
  qty_0 boolean DEFAULT false,
  label_1 numeric(12,2),
  amount_2 integer,
  status_3 numeric(12,2),
  source_4 text,
  label_5 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX price_history_created_at_idx ON price_history (created_at);
COMMENT ON TABLE price_history IS 'Owned by the commerce team';

CREATE TABLE suppliers (
  id bigserial PRIMARY KEY,
  audit_log_id bigint,
  name_0 integer,
  label_1 integer,
  meta_2 boolean DEFAULT false,
  source_3 text,
  amount_4 text,
  region_5 text,
  amount_6 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX suppliers_created_at_idx ON suppliers (created_at);

CREATE TABLE purchase_orders (
  id bigserial PRIMARY KEY,
  media_id bigint,
  code_0 text,
  kind_1 numeric(12,2),
  code_2 timestamptz,
  meta_3 jsonb,
  meta_4 boolean DEFAULT false,
  code_5 integer,
  qty_6 jsonb,
  notes_7 numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX purchase_orders_created_at_idx ON purchase_orders (created_at);

CREATE TABLE purchase_order_lines (
  id bigserial PRIMARY KEY,
  team_member_id bigint,
  source_0 jsonb,
  kind_1 jsonb,
  meta_2 numeric(12,2),
  status_3 numeric(12,2),
  qty_4 numeric(12,2),
  amount_5 integer,
  meta_6 boolean DEFAULT false,
  notes_7 timestamptz,
  kind_8 jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX purchase_order_lines_created_at_idx ON purchase_order_lines (created_at);
COMMENT ON TABLE purchase_order_lines IS 'Owned by the growth team';

CREATE TABLE returns (
  id bigserial PRIMARY KEY,
  audit_log_id bigint,
  region_0 jsonb,
  label_1 numeric(12,2),
  status_2 jsonb,
  meta_3 boolean DEFAULT false,
  label_4 boolean DEFAULT false,
  notes_5 integer,
  qty_6 text,
  source_7 text,
  amount_8 numeric(12,2),
  qty_9 boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX returns_created_at_idx ON returns (created_at);

CREATE TABLE return_items (
  id bigserial PRIMARY KEY,
  product_tag_id bigint,
  status_0 timestamptz,
  amount_1 timestamptz,
  amount_2 text,
  name_3 timestamptz,
  label_4 numeric(12,2),
  meta_5 boolean DEFAULT false,
  source_6 jsonb,
  notes_7 text,
  name_8 integer,
  code_9 timestamptz,
  meta_10 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX return_items_created_at_idx ON return_items (created_at);

CREATE TABLE loyalty_points (
  id bigserial PRIMARY KEY,
  review_vote_id bigint,
  meta_0 timestamptz,
  code_1 numeric(12,2),
  notes_2 integer,
  source_3 numeric(12,2),
  amount_4 timestamptz,
  amount_5 numeric(12,2),
  name_6 numeric(12,2),
  region_7 jsonb,
  region_8 jsonb,
  status_9 text,
  status_10 text,
  source_11 numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX loyalty_points_created_at_idx ON loyalty_points (created_at);
COMMENT ON TABLE loyalty_points IS 'Owned by the platform team';

CREATE TABLE gift_cards (
  id bigserial PRIMARY KEY,
  return_item_id bigint,
  code_0 integer,
  name_1 timestamptz,
  meta_2 text,
  region_3 numeric(12,2),
  notes_4 integer,
  amount_5 timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gift_cards_created_at_idx ON gift_cards (created_at);
