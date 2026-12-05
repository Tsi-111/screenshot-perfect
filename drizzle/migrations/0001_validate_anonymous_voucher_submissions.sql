ALTER POLICY "Anyone can issue an anonymized empowerment voucher"
ON public.enat_bank_vouchers
TO anon
WITH CHECK (
  voucher_code ~ '^ENAT-EKEF-[A-Z0-9-]+$'
  AND char_length(voucher_code) <= 60
  AND referral_code ~ '^(YE|USSD)-2026-[A-Z0-9-]+$'
  AND char_length(referral_code) <= 60
  AND life_role IN ('Housewife / Mother', 'Domestic Worker', 'Student', 'Employed')
  AND pathway IN ('Savings', 'Micro-Loan', 'Livelihood Grant')
);