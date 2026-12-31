
import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';

import {
  arenaDb,
  ensureArenaTables,
  getRazorpayConfig,
  type RazorpayMode,
} from '@/lib/arena';

export const runtime = 'nodejs';

function validSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expected = createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest();

  const actual = Buffer.from(signature, 'hex');

  return (
    actual.length === expected.length &&
    timingSafeEqual(actual, expected)
  );
}

export async function POST(req: NextRequest) {
  try {
    await ensureArenaTables();

    const body = await req.json();

    const bookingId = String(body.bookingId || '').trim();
    const orderId = String(body.razorpay_order_id || '').trim();
    const paymentId = String(body.razorpay_payment_id || '').trim();
    const signature = String(body.razorpay_signature || '').trim();

    if (!bookingId || !orderId || !paymentId || !signature) {
      return NextResponse.json(
        { ok: false, error: 'Payment verification details are incomplete.' },
        { status: 400 }
      );
    }

    const db = arenaDb();

    // Sports booking: use the exact Razorpay mode that created its order.
    const bookingResult = await db.query(
      `SELECT
         id,
         razorpay_order_id,
         razorpay_payment_id,
         razorpay_mode,
         payment_status
       FROM arena_bookings
       WHERE id = $1
       LIMIT 1`,
      [bookingId]
    );

    if (bookingResult.rows.length) {
      const booking = bookingResult.rows[0];

      if (booking.razorpay_order_id !== orderId) {
        return NextResponse.json(
          { ok: false, error: 'Payment order does not match this booking.' },
          { status: 400 }
        );
      }

      const mode = String(booking.razorpay_mode || '') as RazorpayMode;

      if (mode !== 'test' && mode !== 'live') {
        return NextResponse.json(
          { ok: false, error: 'Invalid Razorpay mode for this booking.' },
          { status: 500 }
        );
      }

      const config = getRazorpayConfig(mode);

      if (!validSignature(orderId, paymentId, signature, config.secret)) {
        return NextResponse.json(
          { ok: false, error: 'Payment signature verification failed.' },
          { status: 400 }
        );
      }

      // Idempotency: a repeated callback for the same payment is successful.
      if (booking.payment_status === 'paid') {
        if (booking.razorpay_payment_id !== paymentId) {
          return NextResponse.json(
            { ok: false, error: 'A different payment is already recorded.' },
            { status: 409 }
          );
        }

        const existing = await db.query(
          `SELECT
             id,
             facility,
             resource_unit,
             customer_name,
             phone,
             booking_date::text AS booking_date,
             start_time::text AS start_time,
             end_time::text AS end_time,
             amount_total,
             advance_amount,
             amount_paid
           FROM arena_bookings
           WHERE id = $1`,
          [bookingId]
        );

        return NextResponse.json({
          ok: true,
          alreadyProcessed: true,
          booking: existing.rows[0],
        });
      }

      if (booking.payment_status !== 'created') {
        return NextResponse.json(
          { ok: false, error: 'This booking is no longer awaiting payment.' },
          { status: 409 }
        );
      }

      const result = await db.query(
        `UPDATE arena_bookings
         SET
           payment_status = 'paid',
           booking_status = 'confirmed',
           amount_paid = advance_amount,
           razorpay_payment_id = $3,
           payment_expires_at = NULL,
           updated_at = NOW()
         WHERE id = $1
           AND razorpay_order_id = $2
           AND payment_status = 'created'
         RETURNING
           id,
           facility,
           resource_unit,
           customer_name,
           phone,
           booking_date::text AS booking_date,
           start_time::text AS start_time,
           end_time::text AS end_time,
           amount_total,
           advance_amount,
           amount_paid`,
        [bookingId, orderId, paymentId]
      );

      if (!result.rows.length) {
        // Handle a simultaneous webhook update or duplicate callback.
        const latest = await db.query(
          `SELECT
             id,
             facility,
             resource_unit,
             customer_name,
             phone,
             booking_date::text AS booking_date,
             start_time::text AS start_time,
             end_time::text AS end_time,
             amount_total,
             advance_amount,
             amount_paid,
             payment_status,
             razorpay_payment_id
           FROM arena_bookings
           WHERE id = $1`,
          [bookingId]
        );

        const row = latest.rows[0];

        if (
          row?.payment_status === 'paid' &&
          row?.razorpay_payment_id === paymentId
        ) {
          return NextResponse.json({
            ok: true,
            alreadyProcessed: true,
            booking: row,
          });
        }

        return NextResponse.json(
          { ok: false, error: 'Booking payment could not be updated.' },
          { status: 409 }
        );
      }

      return NextResponse.json({
        ok: true,
        booking: result.rows[0],
      });
    }

    // Event and package payments.
    const config = getRazorpayConfig();

    if (!validSignature(orderId, paymentId, signature, config.secret)) {
      return NextResponse.json(
        { ok: false, error: 'Payment signature verification failed.' },
        { status: 400 }
      );
    }

    const event = await db.query(
      `UPDATE arena_event_enquiries
       SET
         payment_status = 'paid',
         razorpay_payment_id = $3,
         updated_at = NOW()
       WHERE id = $1
         AND razorpay_order_id = $2
         AND payment_status = 'created'
       RETURNING
         id,
         event_type AS "eventType",
         customer_name AS "customerName",
         advance_amount AS "advancePaid",
         quote_amount AS "quoteTotal"`,
      [bookingId, orderId, paymentId]
    );

    if (event.rows.length) {
      return NextResponse.json({ ok: true, event: event.rows[0] });
    }

    const purchase = await db.query(
      `UPDATE arena_package_purchases
       SET
         payment_status = 'paid',
         razorpay_payment_id = $3,
         updated_at = NOW()
       WHERE id = $1
         AND razorpay_order_id = $2
         AND payment_status = 'created'
       RETURNING
         id,
         package_id AS "packageId",
         customer_name AS "customerName",
         amount`,
      [bookingId, orderId, paymentId]
    );

    if (purchase.rows.length) {
      return NextResponse.json({
        ok: true,
        purchase: purchase.rows[0],
      });
    }

    // Recognise duplicate callbacks for already-paid event/package records.
    const existingEvent = await db.query(
      `SELECT id, payment_status, razorpay_payment_id
       FROM arena_event_enquiries
       WHERE id = $1 AND razorpay_order_id = $2`,
      [bookingId, orderId]
    );

    const existingPurchase = await db.query(
      `SELECT id, payment_status, razorpay_payment_id
       FROM arena_package_purchases
       WHERE id = $1 AND razorpay_order_id = $2`,
      [bookingId, orderId]
    );

    const existingRecord =
      existingEvent.rows[0] || existingPurchase.rows[0];

    if (
      existingRecord?.payment_status === 'paid' &&
      existingRecord?.razorpay_payment_id === paymentId
    ) {
      return NextResponse.json({
        ok: true,
        alreadyProcessed: true,
      });
    }

    return NextResponse.json(
      { ok: false, error: 'Payment record not found or payment not processed.' },
      { status: 404 }
    );
  } catch (error) {
    console.error('Razorpay verification error:', error);

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Payment verification failed.',
      },
      { status: 503 }
    );
  }
}
