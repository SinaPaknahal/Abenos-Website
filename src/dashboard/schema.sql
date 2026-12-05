CREATE TABLE IF NOT EXISTS abnoos_product_edits (
  slug text PRIMARY KEY,
  fields jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS abnoos_staff (
  username text PRIMARY KEY,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('SUPER_ADMIN', 'PRODUCT_SUPPORT', 'SEO_SPECIALIST')),
  active boolean NOT NULL DEFAULT true,
  last_login timestamptz
);
CREATE TABLE IF NOT EXISTS abnoos_staff_sessions (
  token_hash text PRIMARY KEY,
  username text NOT NULL REFERENCES abnoos_staff(username),
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS abnoos_login_attempts (
  username text PRIMARY KEY,
  attempts integer NOT NULL,
  window_start timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS abnoos_audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor text NOT NULL,
  action text NOT NULL,
  resource text NOT NULL,
  happened_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS abnoos_price_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug text NOT NULL,
  actor text NOT NULL,
  previous bigint NOT NULL CHECK (previous >= 0),
  price bigint NOT NULL CHECK (price >= 0),
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS abnoos_price_history_slug ON abnoos_price_history(slug, id DESC);

CREATE TABLE IF NOT EXISTS abnoos_manual_rates (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  price bigint NOT NULL CHECK (price > 0),
  actor text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS abnoos_manual_rates_currency ON abnoos_manual_rates(currency, id DESC);

CREATE TABLE IF NOT EXISTS abnoos_store_control (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  settings jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS abnoos_inquiries (
  reference text PRIMARY KEY,
  payload jsonb NOT NULL,
  reviewed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS abnoos_taxonomy (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  categories jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS abnoos_coupons (
  code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9-]{3,32}$'),
  percent integer NOT NULL CHECK (percent BETWEEN 1 AND 100),
  active boolean NOT NULL DEFAULT true
);
