
import { NextRequest, NextResponse } from 'next/server';
import type { PoolClient } from 'pg';

import {
  arenaDb,
  ensureArenaTables,
  ARENA_FACILITIES,
  facilityPrice,
  bookingEnd,
  isValidDate,
  indiaToday,
  indiaTime,
  newArenaId,
  getAdvancePercent,
  getRazorpayConfig,
} from '@/lib/arena';

export const runtime = 'nodejs';

function minutes(value: string): number {
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

function validHours(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 8;
}

export async function GET(req: NextRequest) {
  try {
    await ensureArenaTables();

    const params = req.nextUrl.searchParams;
    const facilityId = params.get('facility') || '';
    const date = params.get('date') || '';
    const hours = Number(params.get('hours') || 1);

    const facility = ARENA_FACILITIES.find(
      (item) => item.id === facilityId
    );

    if (!facility || !isValidDate(date) || !validHours(hours)) {
      return NextResponse.json(
        { error: 'Choose a valid facility, date and duration.' },
        { status: 400 }
      );
    }

    if (date < indiaToday()) {
      return NextResponse.json(
        { error: 'Past dates cannot be booked.' },
        { status: 400 }
      );
    }

    const { rows } = await arenaDb().query(
      `SELECT
         resource_unit,
         to_char(start_time, 'HH24:MI') AS start_time,
         to_char(end_time, 'HH24:MI') AS end_time
       FROM arena_bookings
       WHERE booking_date = $1
         AND (
           payment_status = 'paid'
           OR (
             payment_status = 'created'
             AND payment_expires_at > NOW()
           )
         )
         AND booking_status <> 'cancelled'`,
      [date]
    );

    const slots: string[] = [];

    for (let time = 0; time < 1440; time += 60) {
      const start = `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(
        time % 60
      ).padStart(2, '0')}`;

      if (time + hours * 60 > 1440) continue;

      if (
        date === indiaToday() &&
        minutes(start) <= minutes(indiaTime())
      ) {
        continue;
      }

      slots.push(start);
    }

    const availability = slots.map((start) => {
      const end = bookingEnd(start, hours);

      const availableUnits = facility.units.filter(
        (unit) =>
          !rows.some(
            (row: {
              resource_unit: string;
              start_time: string;
              end_time: string;
            }) =>
              row.resource_unit === unit &&
              minutes(start) < minutes(row.end_time) &&
              minutes(end) > minutes(row.start_time)
          )
      );

      return {
        startTime: start,
        endTime: end,
        available: availableUnits.length > 0,
        availableUnits,
      };
    });

    return NextResponse.json(
      {
        facility: facilityId,
        date,
        hours,
        pricePerHour: facilityPrice(facilityId, date),
        advancePercent: getAdvancePercent(),
        slots: availability,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Arena availability error:', error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Availability unavailable.',
      },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  let client: PoolClient | undefined;
  let transactionStarted = false;

  try {
    await ensureArenaTables();

    const body = await req.json();

    const facilityId = String(body.facility || '');
    const date = String(body.date || '');
    const start = String(body.startTime || '');
    const resourceUnit = String(body.resourceUnit || '');
    const hours = Number(body.hours || 1);
    const name = String(body.customerName || '').trim();
    const phone = String(body.phone || '')
      .replace(/\D/g, '')
      .slice(-10);
    const email = String(body.email || '').trim();

    const facility = ARENA_FACILITIES.find(
      (item) => item.id === facilityId
    );

    if (
      !facility ||
!((facility?.units as readonly string[] | undefined)?.includes(resourceUnit)) ||
      !isValidDate(date) ||
      date < indiaToday() ||
      !/^([01]\d|2[0-3]):00$/.test(start) ||
      !validHours(hours) ||
      name.length < 2 ||
      name.length > 120 ||
      !/^[6-9]\d{9}$/.test(phone) ||
      email.length > 254 ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    ) {
      return NextResponse.json(
        {
          error:
            'Check facility, court, date, time, duration and customer details.',
        },
        { status: 400 }
      );
    }

    if (
      date === indiaToday() &&
      minutes(start) <= minutes(indiaTime())
    ) {
      return NextResponse.json(
        { error: 'This time has already passed.' },
        { status: 400 }
      );
    }

    const end = bookingEnd(start, hours);

    if (minutes(end) <= minutes(start)) {
      return NextResponse.json(
        { error: 'The booking must finish before midnight.' },
        { status: 400 }
      );
    }

    const modeConfig = getRazorpayConfig();
    const advancePercent = getAdvancePercent();
    const rate = facilityPrice(facilityId, date);
    const total = rate * hours;
    const advance = Math.max(
      1,
      Math.ceil((total * advancePercent) / 100)
    );

    const bookingId = newArenaId();
    const receipt = `eg_${bookingId.replace(/-/g, '').slice(0, 24)}`;

    client = await arenaDb().connect();

    await client.query('BEGIN');
    transactionStarted = true;

    // Serialize booking allocation for the selected date.
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtext($1))',
      [`eden-gardens-booking:${date}`]
    );

    const { rows } = await client.query(
      `SELECT resource_unit
       FROM arena_bookings
       WHERE booking_date = $1
         AND (
           payment_status = 'paid'
           OR (
             payment_status = 'created'
             AND payment_expires_at > NOW()
           )
         )
         AND booking_status <> 'cancelled'
         AND start_time < $3::time
         AND end_time > $2::time`,
      [date, start, end]
    );

    // Validate the exact unit selected by the customer.
    const unitIsAvailable = !rows.some(
      (row: { resource_unit: string }) =>
        row.resource_unit === resourceUnit
    );

    if (!unitIsAvailable) {
      await client.query('ROLLBACK');
      transactionStarted = false;

      return NextResponse.json(
        {
          error:
            'This court or unit was just booked. Please select another.',
        },
        { status: 409 }
      );
    }

    const unit = resourceUnit;

    const orderResponse = await fetch(
      'https://api.razorpay.com/v1/orders',
      {
        method: 'POST',
        headers: {
          Authorization:
            'Basic ' +
            Buffer.from(
              `${modeConfig.id}:${modeConfig.secret}`
            ).toString('base64'),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: advance * 100,
          currency: 'INR',
          receipt,
          notes: {
            booking_id: bookingId,
            facility: facility.label,
            resource_unit: unit,
            booking_date: date,
            razorpay_mode: modeConfig.mode,
          },
        }),
        cache: 'no-store',
      }
    );

    const orderData = await orderResponse.json();

    if (!orderResponse.ok || !orderData.id) {
      throw new Error(
        orderData.error?.description ||
          'Could not create Razorpay order.'
      );
    }

    await client.query(
      `INSERT INTO arena_bookings (
         id,
         category,
         facility,
         resource_unit,
         customer_name,
         phone,
         email,
         booking_date,
         start_time,
         end_time,
         duration_hours,
         amount_total,
         advance_amount,
         payment_status,
         booking_status,
         razorpay_order_id,
         razorpay_mode,
         payment_expires_at
       )
       VALUES (
         $1, 'sports', $2, $3, $4, $5, $6, $7,
         $8, $9, $10, $11, $12, 'created', 'pending',
         $13, $14, NOW() + INTERVAL '15 minutes'
       )`,
      [
        bookingId,
        facility.label,
        unit,
        name,
        phone,
        email || null,
        date,
        start,
        end,
        hours,
        total,
        advance,
        orderData.id,
        modeConfig.mode,
      ]
    );

    await client.query('COMMIT');
    transactionStarted = false;

    return NextResponse.json({
      bookingId,
      orderId: orderData.id,
      keyId: modeConfig.id,
      mode: modeConfig.mode,
      amount: advance * 100,
      currency: 'INR',
      totalAmount: total,
      advanceAmount: advance,
      remainingAmount: total - advance,
      resourceUnit: unit,
      customer: {
        name,
        phone,
        email,
      },
    });
  } catch (error) {
    if (client && transactionStarted) {
      await client.query('ROLLBACK').catch(() => undefined);
    }

    console.error('Arena booking creation error:', error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Could not start payment.',
      },
      { status: 503 }
    );
  } finally {
    client?.release();
  }
}
