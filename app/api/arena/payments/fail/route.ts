
import { NextRequest, NextResponse } from 'next/server';
import { arenaDb, ensureArenaTables } from '@/lib/arena';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await ensureArenaTables();

    const { bookingId, razorpay_order_id } = await req.json();

    if (!bookingId || !razorpay_order_id) {
      return NextResponse.json(
        { error: 'Booking and order details are required.' },
        { status: 400 }
      );
    }

    const { rows } = await arenaDb().query(
      `UPDATE arena_bookings
       SET payment_status = 'failed',
           booking_status = 'cancelled',
           payment_expires_at = NULL,
           updated_at = NOW()
       WHERE id = $1
         AND razorpay_order_id = $2
         AND payment_status = 'created'
       RETURNING id`,
      [bookingId, razorpay_order_id]
    );

    return NextResponse.json({
      ok: true,
      released: rows.length > 0
    });
  } catch (error) {
    console.error('Failed payment update error:', error);

    return NextResponse.json(
      { error: 'Could not update failed payment.' },
      { status: 503 }
    );
  }
}
