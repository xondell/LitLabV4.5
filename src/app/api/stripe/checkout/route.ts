import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'
import { getStripeEnv } from '@/lib/env'
import { routing } from '@/i18n/routing'

export async function POST(request: Request) {
  try {
    const { secretKey, premiumPriceId } = getStripeEnv();
    const siteUrl = new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin,
    );
    const body = (await request.json().catch(() => ({}))) as { locale?: string };
    const locale = routing.locales.includes(
      body.locale as (typeof routing.locales)[number],
    )
      ? body.locale!
      : routing.defaultLocale;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('stripe_customer_id, subscribed')
      .eq('id', user.id)
      .single();
    if (profileError) throw profileError;
    if (profile.subscribed) {
      return Response.json({ error: 'Subscription already active' }, { status: 409 });
    }

    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: premiumPriceId, quantity: 1 }],
      client_reference_id: user.id,
      customer: profile.stripe_customer_id ?? undefined,
      customer_email: profile.stripe_customer_id ? undefined : user.email,
      metadata: { user_id: user.id },
      subscription_data: { metadata: { user_id: user.id } },
      success_url: new URL(`/${locale}/dashboard?upgraded=true`, siteUrl).toString(),
      cancel_url: new URL(`/${locale}/dashboard`, siteUrl).toString(),
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error(
      'Stripe checkout failed:',
      error instanceof Error ? error.message : 'unknown',
    );
    return Response.json({ error: 'Unable to start checkout' }, { status: 500 });
  }
}
