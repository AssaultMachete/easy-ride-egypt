ALTER TABLE public.rides ALTER COLUMN total_seats SET DEFAULT 14;
UPDATE public.rides SET total_seats = 14 WHERE total_seats <> 14;