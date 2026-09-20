const readRequired = (name: string, value: string | undefined) => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

export const getPublicSupabaseEnv = () => ({
  url: readRequired(
    'NEXT_PUBLIC_SUPABASE_URL',
    process.env.NEXT_PUBLIC_SUPABASE_URL,
  ),
  publishableKey: readRequired(
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ),
});

export const getSupabaseAdminEnv = () => ({
  ...getPublicSupabaseEnv(),
  serviceRoleKey: readRequired(
    'SUPABASE_SERVICE_ROLE_KEY',
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  ),
});

export const getStripeEnv = () => ({
  secretKey: readRequired('STRIPE_SECRET_KEY', process.env.STRIPE_SECRET_KEY),
  webhookSecret: readRequired(
    'STRIPE_WEBHOOK_SECRET',
    process.env.STRIPE_WEBHOOK_SECRET,
  ),
  premiumPriceId: readRequired(
    'STRIPE_PREMIUM_PRICE_ID',
    process.env.STRIPE_PREMIUM_PRICE_ID,
  ),
});
