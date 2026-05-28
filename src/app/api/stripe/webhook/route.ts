import Stripe from 'stripe'
import { getAdminClient } from '@/lib/supabase/admin'

export async function POST(request: Request) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeSecret || !webhookSecret) {
    return new Response('Stripe keys missing', { status: 500 });
  }

  const stripe = new Stripe(stripeSecret);
  const body = await request.text();
  const sig = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: any) {
    console.error('Webhook error:', err.message);
    return new Response('Invalid signature', { status: 400 });
  }

  const adminClient = getAdminClient();

  // Log event to DB
  await adminClient.from('stripe_events').insert({
    event_id: event.id,
    type: event.type,
    data: event.data as any,
    customer_id: (event.data.object as any).customer ?? null,
  });

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      await adminClient.from('profiles')
        .update({
          stripe_customer_id: session.customer as string,
          role: 'creator',
          subscribed: true,
        })
        .eq('id', session.client_reference_id!);
      break;
    }
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription;
      const active = sub.status === 'active';
      await adminClient.from('profiles')
        .update({ role: active ? 'creator' : 'student', subscribed: active })
        .eq('stripe_customer_id', sub.customer as string);
      break;
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      await adminClient.from('profiles')
        .update({ role: 'student', subscribed: false })
        .eq('stripe_customer_id', sub.customer as string);
      break;
    }
  }

  return new Response('ok', { status: 200 });
}
