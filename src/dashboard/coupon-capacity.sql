ALTER TABLE abnoos_coupons ADD COLUMN IF NOT EXISTS capacity integer CHECK (capacity > 0);
CREATE INDEX IF NOT EXISTS abnoos_inquiries_coupon_idx ON abnoos_inquiries ((payload->>'couponCode')) WHERE payload->>'kind' = 'proforma';
