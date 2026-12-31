
import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';

import {
  arenaDb,
  ensureArenaTables,
  type RazorpayMode,
} from '@/lib/arena';

export const runtime = 'nodejs';

function verifySignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expected = createHmac('sha256', secret)
    .update(rawBody)
    .digest();

  const actual = Buffer.from(signature, 'hex');

  return (
    actual.length === expected.length &&
    timingSafeEqual(actual, expected)
  );
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';

    if (!signature) {
      return NextResponse.json(
        { ok: false, error: 'Webhook signature is missing.' },
        { status: 400 }
      );
    }

    const testSecret = process.env.RAZORPAY_TEST_WEBHOOK_SECRET || '';
    const liveSecret = process.env.RAZORPAY_LIVE_WEBHOOK_SECRET || '';
    const legacySecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

    let mode: RazorpayMode | null = null;

    if (testSecret && verifySignature(rawBody, signature, testSecret)) {
      mode = 'test';
    } else if (liveSecret && verifySignature(rawBody, signature, liveSecret)) {
      mode = 'live';
    } else if (
      legacySecret &&
      verifySignature(rawBody, signature, legacySecret)
    ) {
      // Backward compatibility with the previous single-secret setup.
      mode = null;
    } else {
      return NextResponse.json(
        { ok: false, error: 'Invalid webhook signature.' },
        { status: 400 }
      );
    }

    let event: {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
          };
        };
      };
    };

    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Invalid webhook payload.' },
        { status: 400 }
      );
    }

    if (event.event !== 'payment.captured') {
      return NextResponse.json({
        ok: true,
        ignored: true,
        event: event.event || 'unknown',
      });
    }

    const payment = event.payload?.payment?.entity;
    const orderId = payment?.order_id;
    const paymentId = payment?.id;

    if (!orderId || !paymentId) {
      return NextResponse.json(
        { ok: false, error: 'Payment event is incomplete.' },
        { status: 400 }
      );
    }

    await ensureArenaTables();

    const db = arenaDb();

    // Update the sports booking. When mode is known, enforce it.
    await db.query(
      `UPDATE arena_bookings
       SET
         payment_status = 'paid',
         booking_status = 'confirmed',
         amount_paid = advance_amount,
         razorpay_payment_id = $2,
         payment_expires_at = NULL,
         updated_at = NOW()
       WHERE razorpay_order_id = $1
         AND payment_status = 'created'
         AND ($3::text IS NULL OR razorpay_mode = $3)`,
      [orderId, paymentId, mode]
    );

    await db.query(
      `UPDATE arena_event_enquiries
       SET
         payment_status = 'paid',
         razorpay_payment_id = $2,
         updated_at = NOW()
       WHERE razorpay_order_id = $1
         AND payment_status = 'created'`,
      [orderId, paymentId]
    );

    await db.query(
      `UPDATE arena_package_purchases
       SET
         payment_status = 'paid',
         razorpay_payment_id = $2,
         updated_at = NOW()
       WHERE razorpay_order_id = $1
         AND payment_status = 'created'`,
      [orderId, paymentId]
    );

    return NextResponse.json({
      ok: true,
      event: event.event,
    });
  } catch (error) {
    console.error('Razorpay webhook error:', error);

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Webhook processing failed.',
      },
      { status: 503 }
    );
  }
}
