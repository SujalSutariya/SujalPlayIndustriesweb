BEGIN;

ALTER TABLE public.company_settings
ALTER COLUMN "tagline"
SET DEFAULT 'Khushiyon Ka Khajana';

COMMIT;