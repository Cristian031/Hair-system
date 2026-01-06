-- Create barbers table
CREATE TABLE IF NOT EXISTS public.barbers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  commission_percentage DECIMAL NOT NULL DEFAULT 50,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create services table
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT,
  service_type TEXT NOT NULL CHECK (service_type IN ('Corte', 'Barba', 'Combo')),
  barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
  price DECIMAL NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('Efectivo', 'Tarjeta', 'Transferencia')),
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create expenses table
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description TEXT NOT NULL,
  amount DECIMAL NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Insumos', 'Limpieza', 'Alquiler', 'Servicios', 'Otros')),
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_services_date ON public.services(date DESC);
CREATE INDEX IF NOT EXISTS idx_services_barber ON public.services(barber_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(date DESC);

-- Insert default barbers (example data)
INSERT INTO public.barbers (name, commission_percentage, active)
VALUES 
  ('Barbero 1', 50, true),
  ('Barbero 2', 50, true),
  ('Barbero 3', 50, true)
ON CONFLICT (id) DO NOTHING;
