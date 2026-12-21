ALTER TABLE public.provider_services
  ADD COLUMN featured_position integer;

ALTER TABLE public.provider_services
  ADD CONSTRAINT provider_services_featured_position_range
  CHECK (featured_position IS NULL OR featured_position BETWEEN 1 AND 10);

CREATE UNIQUE INDEX provider_services_service_position_unique
  ON public.provider_services (service_no, featured_position)
  WHERE featured_position IS NOT NULL;

COMMENT ON COLUMN public.provider_services.featured_position IS 'Optional manual featured position 1-10 within this service; unique per service when set.';