CREATE TABLE public.passenger_verifications (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  national_id text NOT NULL UNIQUE,
  identity_image_path text NOT NULL,
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  verification_review_note text,
  verification_reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT passenger_national_id_14_digits CHECK (national_id ~ '^[0-9]{14}$')
);

GRANT SELECT ON public.passenger_verifications TO authenticated;
GRANT INSERT (user_id, national_id, identity_image_path) ON public.passenger_verifications TO authenticated;
GRANT UPDATE (national_id, identity_image_path) ON public.passenger_verifications TO authenticated;
GRANT ALL ON public.passenger_verifications TO service_role;
ALTER TABLE public.passenger_verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Passengers view own identity verification"
ON public.passenger_verifications FOR SELECT TO authenticated
USING (auth.uid() = user_id);
CREATE POLICY "Passengers create own identity verification"
ON public.passenger_verifications FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Passengers update own identity documents"
ON public.passenger_verifications FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.guard_passenger_verification_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() = OLD.user_id AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
      OR NEW.verification_review_note IS DISTINCT FROM OLD.verification_review_note
      OR NEW.verification_reviewed_at IS DISTINCT FROM OLD.verification_reviewed_at THEN
      RAISE EXCEPTION 'Only an administrator can review identity documents';
    END IF;
    IF NEW.national_id IS DISTINCT FROM OLD.national_id
      OR NEW.identity_image_path IS DISTINCT FROM OLD.identity_image_path THEN
      NEW.verification_status := 'pending';
      NEW.verification_review_note := NULL;
      NEW.verification_reviewed_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_passenger_verification_changes ON public.passenger_verifications;
CREATE TRIGGER trg_guard_passenger_verification_changes
BEFORE UPDATE ON public.passenger_verifications
FOR EACH ROW EXECUTE FUNCTION public.guard_passenger_verification_changes();

CREATE POLICY "Passengers upload own identity images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'passenger-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Passengers view own identity images"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'passenger-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Passengers delete own identity images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'passenger-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE OR REPLACE FUNCTION public.guard_driver_verification_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() = OLD.user_id AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
      OR NEW.verification_review_note IS DISTINCT FROM OLD.verification_review_note
      OR NEW.verification_reviewed_at IS DISTINCT FROM OLD.verification_reviewed_at THEN
      RAISE EXCEPTION 'Only an administrator can review driver documents';
    END IF;
    IF NEW.driver_license_image_path IS DISTINCT FROM OLD.driver_license_image_path
      OR NEW.microbus_plate_image_path IS DISTINCT FROM OLD.microbus_plate_image_path THEN
      NEW.verification_status := 'pending';
      NEW.verification_review_note := NULL;
      NEW.verification_reviewed_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_driver_verification_changes ON public.drivers;
CREATE TRIGGER trg_guard_driver_verification_changes
BEFORE UPDATE ON public.drivers
FOR EACH ROW EXECUTE FUNCTION public.guard_driver_verification_changes();

CREATE OR REPLACE FUNCTION public.require_approved_driver_for_rides()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  driver_verification_status text;
  license_image_path text;
  plate_image_path text;
BEGIN
  IF NEW.driver_id IS NULL THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;
  SELECT verification_status, driver_license_image_path, microbus_plate_image_path
  INTO driver_verification_status, license_image_path, plate_image_path
  FROM public.drivers WHERE id = NEW.driver_id;
  IF driver_verification_status IS DISTINCT FROM 'approved'
    OR license_image_path IS NULL
    OR plate_image_path IS NULL THEN
    RAISE EXCEPTION 'Driver documents must be approved before adding rides';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_require_approved_driver_for_rides ON public.rides;
CREATE TRIGGER trg_require_approved_driver_for_rides
BEFORE INSERT OR UPDATE ON public.rides
FOR EACH ROW EXECUTE FUNCTION public.require_approved_driver_for_rides();