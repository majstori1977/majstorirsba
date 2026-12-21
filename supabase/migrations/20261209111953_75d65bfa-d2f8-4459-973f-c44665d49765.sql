CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;

CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE, sort_order INTEGER NOT NULL);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.services (service_no INTEGER PRIMARY KEY, category_id INTEGER NOT NULL REFERENCES public.categories(id), name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, description TEXT NOT NULL);
CREATE INDEX idx_services_category ON public.services(category_id);
CREATE INDEX idx_services_slug ON public.services(slug);
GRANT SELECT ON public.services TO anon, authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view services" ON public.services FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can manage services" ON public.services FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.providers (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT, viber TEXT, whatsapp TEXT, email TEXT, website TEXT, address TEXT,
  service_area TEXT, notes TEXT, photo_url TEXT, membership_expires_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  provider_type TEXT NOT NULL DEFAULT 'majstor' CHECK (provider_type IN ('majstor','izvodjac','firma')),
  gallery_urls TEXT[] NOT NULL DEFAULT '{}'
);
CREATE INDEX idx_providers_name ON public.providers(name);
CREATE INDEX idx_providers_active ON public.providers(deleted_at, membership_expires_at);
GRANT SELECT ON public.providers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.providers TO authenticated;
GRANT ALL ON public.providers TO service_role;
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active non-expired providers" ON public.providers FOR SELECT TO anon, authenticated USING (deleted_at IS NULL AND (membership_expires_at IS NULL OR membership_expires_at > now()));
CREATE POLICY "Admins can view all providers" ON public.providers FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert providers" ON public.providers FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update providers" ON public.providers FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete providers" ON public.providers FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.provider_services (
  provider_id TEXT NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
  service_no INTEGER NOT NULL REFERENCES public.services(service_no) ON DELETE CASCADE,
  featured_position integer CONSTRAINT provider_services_featured_position_range CHECK (featured_position IS NULL OR featured_position BETWEEN 1 AND 10),
  emergency_24_7 boolean NOT NULL DEFAULT false,
  PRIMARY KEY (provider_id, service_no)
);
CREATE INDEX idx_provider_services_service ON public.provider_services(service_no);
CREATE UNIQUE INDEX provider_services_service_position_unique ON public.provider_services (service_no, featured_position) WHERE featured_position IS NOT NULL;
COMMENT ON COLUMN public.provider_services.featured_position IS 'Optional manual featured position 1-10 within this service; unique per service when set.';
GRANT SELECT ON public.provider_services TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.provider_services TO authenticated;
GRANT ALL ON public.provider_services TO service_role;
ALTER TABLE public.provider_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view provider_services for active providers" ON public.provider_services FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.providers p WHERE p.id = provider_id AND p.deleted_at IS NULL AND (p.membership_expires_at IS NULL OR p.membership_expires_at > now())));
CREATE POLICY "Admins can manage provider_services" ON public.provider_services FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.provider_events (
  id BIGSERIAL PRIMARY KEY,
  provider_id TEXT NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('profile_view', 'call_click')),
  session_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_provider_events_provider_date ON public.provider_events(provider_id, created_at DESC);
CREATE INDEX idx_provider_events_type_date ON public.provider_events(event_type, created_at DESC);
GRANT SELECT ON public.provider_events TO authenticated;
GRANT ALL ON public.provider_events TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.provider_events_id_seq TO service_role;
ALTER TABLE public.provider_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read provider_events" ON public.provider_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.admin_login_attempts (identifier TEXT PRIMARY KEY, failed_count INTEGER NOT NULL DEFAULT 0, locked_until TIMESTAMPTZ, updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
GRANT ALL ON public.admin_login_attempts TO service_role;
ALTER TABLE public.admin_login_attempts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.admin_recovery_codes (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL, code_hash TEXT NOT NULL, used_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX idx_admin_recovery_codes_user ON public.admin_recovery_codes(user_id);
GRANT ALL ON public.admin_recovery_codes TO service_role;
ALTER TABLE public.admin_recovery_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view provider photos" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'provider-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can upload provider photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'provider-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update provider photos" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'provider-photos' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete provider photos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'provider-photos' AND public.has_role(auth.uid(), 'admin'));

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;