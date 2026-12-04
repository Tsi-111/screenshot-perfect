CREATE TABLE public.cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code text NOT NULL UNIQUE,
  channel text NOT NULL,
  city text NOT NULL,
  urgent_72h boolean NOT NULL DEFAULT false,
  is_safe_now boolean,
  support_needed text[] NOT NULL DEFAULT '{}',
        gps_coords text,
        status text NOT NULL DEFAULT 'Pending',
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT cases_channel_check CHECK (channel IN ('Web App', 'Hidden SMS', 'USSD *384*272727#', 'Bystander')),
        CONSTRAINT cases_city_check CHECK (city IN ('Addis Ababa', 'Adama', 'Dessie', 'Arbaminch')),
        CONSTRAINT cases_status_check CHECK (status IN ('Pending', 'In Progress', 'Referred', 'Completed')),
        CONSTRAINT cases_referral_format_check CHECK (referral_code ~ '^(YE|USSD)-2026-[A-Z0-9-]+$'),
        CONSTRAINT cases_support_size_check CHECK (cardinality(support_needed) <= 5),
        CONSTRAINT cases_gps_length_check CHECK (gps_coords IS NULL OR char_length(gps_coords) <= 80)
      );
      GRANT INSERT ON public.cases TO anon;
      GRANT ALL ON public.cases TO service_role;
      ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
      CREATE POLICY "Anyone can submit anonymized support reports"
      ON public.cases FOR INSERT TO anon
      WITH CHECK (
        channel IN ('Web App', 'Hidden SMS', 'USSD *384*272727#', 'Bystander')
        AND status = 'Pending'
        AND cardinality(support_needed) <= 5
      );
      CREATE INDEX cases_priority_created_idx ON public.cases (urgent_72h DESC, created_at DESC);
      CREATE INDEX cases_referral_code_idx ON public.cases (referral_code);

      CREATE TABLE public.enat_bank_vouchers (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        voucher_code text NOT NULL UNIQUE,
        referral_code text NOT NULL,
        life_role text NOT NULL,
        pathway text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT vouchers_code_format_check CHECK (voucher_code ~ '^ENAT-EKEF-[A-Z0-9-]+$'),
        CONSTRAINT vouchers_life_role_check CHECK (life_role IN ('Housewife / Mother', 'Domestic Worker', 'Student', 'Employed')),
        CONSTRAINT vouchers_pathway_check CHECK (pathway IN ('Savings', 'Micro-Loan', 'Livelihood Grant'))
      );
      GRANT INSERT ON public.enat_bank_vouchers TO anon;
      GRANT ALL ON public.enat_bank_vouchers TO service_role;
      ALTER TABLE public.enat_bank_vouchers ENABLE ROW LEVEL SECURITY;
      CREATE POLICY "Anyone can issue an anonymized empowerment voucher"
      ON public.enat_bank_vouchers FOR INSERT TO anon
      WITH CHECK (true);
      CREATE INDEX vouchers_referral_code_idx ON public.enat_bank_vouchers (referral_code);

      INSERT INTO public.cases (referral_code, channel, city, urgent_72h, is_safe_now, support_needed, gps_coords, status, created_at) VALUES
      ('YE-2026-DEMO-001', 'Web App', 'Addis Ababa', true, false, ARRAY['Medical', 'Shelter'], NULL, 'Pending', now() - interval '25 minutes'),
      ('USSD-2026-DEMO-002', 'USSD *384*272727#', 'Adama', true, true, ARRAY['Medical', 'Psychosocial'], NULL, 'In Progress', now() - interval '3 hours'),
      ('YE-2026-DEMO-003', 'Hidden SMS', 'Dessie', false, true, ARRAY['Legal'], NULL, 'Referred', now() - interval '1 day');