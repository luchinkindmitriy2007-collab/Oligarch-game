-- Design scaffold for PostgreSQL. NOT applied or connected by this prototype.
BEGIN;
CREATE TABLE players (
 telegram_user_id BIGINT PRIMARY KEY,
 state JSONB NOT NULL, -- same game-state v2 shape, authoritative on server
 revision BIGINT NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE game_commands (
 telegram_user_id BIGINT NOT NULL REFERENCES players,
 command_id UUID NOT NULL,
 request_hash TEXT NOT NULL,
 response JSONB NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 PRIMARY KEY(telegram_user_id,command_id)
);
CREATE TABLE orders (
 id UUID PRIMARY KEY,
 telegram_user_id BIGINT NOT NULL REFERENCES players,
 sku TEXT NOT NULL,
 catalog_version INTEGER NOT NULL,
 currency TEXT NOT NULL DEFAULT 'XTR' CHECK(currency='XTR'),
 amount INTEGER NOT NULL CHECK(amount>0),
 status TEXT NOT NULL CHECK(status IN ('created','paid','refunded','review')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 paid_at TIMESTAMPTZ
);
CREATE TABLE payments (
 telegram_payment_charge_id TEXT PRIMARY KEY,
 order_id UUID NOT NULL REFERENCES orders,
 telegram_user_id BIGINT NOT NULL REFERENCES players,
 currency TEXT NOT NULL CHECK(currency='XTR'),
 amount INTEGER NOT NULL CHECK(amount>0),
 received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 refunded_at TIMESTAMPTZ
);
CREATE TABLE grants (
 order_id UUID PRIMARY KEY REFERENCES orders, -- one entitlement grant per order
 telegram_payment_charge_id TEXT UNIQUE NOT NULL REFERENCES payments,
 sku TEXT NOT NULL,
 granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 revoked_at TIMESTAMPTZ
);
CREATE TABLE telegram_updates (
 update_id BIGINT PRIMARY KEY,
 processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE sessions (
 token_hash TEXT PRIMARY KEY,
 telegram_user_id BIGINT NOT NULL REFERENCES players,
 expires_at TIMESTAMPTZ NOT NULL
);
COMMIT;
