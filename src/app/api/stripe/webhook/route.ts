import Stripe from 'stripe'
import { getAdminClient } from '@/lib/supabase/admin'
import { getStripeEnv } from '@/lib/env'

const ACTIVE_SUBSCRIPTION_STATUSES = new Set<Stripe.Subscription.Status>([
  'active',
  'trialing',
]);

export async function POST(request: Request) {
  const { secretKey, webhookSecret } = getStripeEnv();
  const stripe = new Stripe(secretKey);
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');
  if (!signature) return new Response('Missing signature', { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error(
      'Stripe webhook signature failed:',
      error instanceof Error ? error.message : 'unknown',
    );
    return new Response('Invalid signature', { status: 400 });
  }

  const adminClient = getAdminClient();
  try {
    let customerId: string | null = null;

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.client_reference_id ?? session.metadata?.user_id;
        customerId =
          typeof session.customer === 'string' ? session.customer : session.customer?.id ?? null;
        if (!userId || !customerId) throw new Error('Checkout session is missing user mapping');

        const { error } = await adminClient
          .from('profiles')
          .update({
            stripe_customer_id: customerId,
            role: 'creator',
            subscribed: true,
          })
          .eq('id', userId)
          .neq('role', 'admin');
        if (error) throw error;
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        customerId =
          typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer.id;
        const active =
          event.type !== 'customer.subscription.deleted' &&
          ACTIVE_SUBSCRIPTION_STATUSES.has(subscription.status);
        const { error } = await adminClient
          .from('profiles')
          .update({ role: active ? 'creator' : 'student', subscribed: active })
          .eq('stripe_customer_id', customerId)
          .neq('role', 'admin');
        if (error) throw error;
        break;
      }
    }

    const { error: logError } = await adminClient.from('stripe_events').insert({
      event_id: event.id,
      type: event.type,
      data: JSON.parse(JSON.stringify(event.data)),
      customer_id: customerId,
    });
    if (logError && logError.code !== '23505') throw logError;
  } catch (error) {
    console.error(
      'Stripe webhook processing failed:',
      error instanceof Error ? error.message : 'unknown',
    );
    return new Response('Webhook processing failed', { status: 500 });
  }

  return new Response('ok', { status: 200 });
}
