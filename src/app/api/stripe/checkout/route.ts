import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const priceId = process.env.STRIPE_PREMIUM_PRICE_ID;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!secretKey || !priceId || !siteUrl) {
    return new Response('Stripe configuration missing', { status: 500 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  const stripe = new Stripe(secretKey);

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    client_reference_id: user.id,
    success_url: `${siteUrl}/ro/dashboard?upgraded=true`,
    cancel_url: `${siteUrl}/ro/dashboard`,
  });

  return Response.json({ url: session.url });
}
