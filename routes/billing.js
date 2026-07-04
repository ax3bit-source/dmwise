// backend/routes/billing.js
import express from 'express';
import Stripe from 'stripe';
import { supabase } from '../lib/supabaseClient.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// IMPORTANT: Stripe webhooks require the raw body string to verify signatures.
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error(`❌ Webhook signature verification failed:`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

// backend/routes/billing.js
// ... existing imports and webhook route ...

// NEW: Create Checkout Session Endpoint
router.post('/create-checkout-session', express.json(), async (req, res) => {
  const { userId, email } = req.body;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription', // Since this is a recurring monthly SaaS fee
      line_items: [
        {
          // We will get this ID from your Stripe Dashboard in the next step
          price: process.env.STRIPE_PRO_PRICE_ID, 
          quantity: 1,
        },
      ],
      // We pass the user's email so Stripe can auto-fill it
      customer_email: email, 
      // We pass the userId in the metadata so our webhook knows exactly who paid
      client_reference_id: userId, 
      
      // Where to send them after the transaction
      success_url: `${process.env.FRONTEND_URL}/dashboard?upgrade=success`,
      cancel_url: `${process.env.FRONTEND_URL}/dashboard?upgrade=canceled`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('❌ Error creating checkout session:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;

  // Handle the distinct lifecycle events
  switch (event.type) {
    case 'checkout.session.completed':
    case 'invoice.paid': {
      const session = event.data.object;
      const customerEmail = session.customer_details?.email;
      const stripeCustomerId = session.customer;

      console.log(`💰 Payment success caught for: ${customerEmail}`);
      
      // Upgrade user tier to 'pro' in Supabase based on email matching
      // (In production, you'd pass the real application userId in the checkout metadata)
      await supabase
        .from('users')
        .update({ 
          billing_tier: 'pro', 
          stripe_customer_id: stripeCustomerId 
        })
        .eq('email', customerEmail);
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      const stripeCustomerId = subscription.customer;

      console.log(`📉 Subscription cancelled for customer ID: ${stripeCustomerId}`);

      // Downgrade back to free tier
      await supabase
        .from('users')
        .update({ billing_tier: 'free' })
        .eq('stripe_customer_id', stripeCustomerId);
      break;
    }

    default:
      console.log(`ℹ️ Unhandled Stripe event type: ${event.type}`);
  }

  res.json({ received: true });
});

export default router;

// backend/routes/billing.js

// NEW: Create Customer Portal Session
router.post('/create-portal-session', express.json(), async (req, res) => {
  const { userId } = req.body;

  try {
    // 1. Look up the user's Stripe Customer ID from Supabase
    const { data: user, error } = await supabase
      .from('users')
      .select('stripe_customer_id')
      .eq('id', userId)
      .single();

    if (error || !user?.stripe_customer_id) {
      return res.status(400).json({ error: 'No active Stripe customer found.' });
    }

    // 2. Generate the Portal Link
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripe_customer_id,
      return_url: `${process.env.FRONTEND_URL}/dashboard`, // Where they go when they click "Return to App"
    });

    res.json({ url: portalSession.url });
  } catch (error) {
    console.error('❌ Error creating portal session:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});