import { Pool } from 'pg';
import { randomUUID } from 'node:crypto';

let pool: Pool | undefined;

export type RazorpayMode = 'test' | 'live';

export interface RazorpayConfig {
  mode: RazorpayMode;
  id: string;
  secret: string;
  webhookSecret: string;
}

export function getRazorpayMode(): RazorpayMode {
  const mode = (process.env.RAZORPAY_MODE || 'test').toLowerCase();

  if (mode !== 'test' && mode !== 'live') {
    throw new Error('RAZORPAY_MODE must be either test or live.');
  }

  return mode;
}

export function getRazorpayConfig(
  requestedMode?: RazorpayMode
): RazorpayConfig {
  const mode = requestedMode || getRazorpayMode();
  const prefix = mode === 'live' ? 'RAZORPAY_LIVE' : 'RAZORPAY_TEST';

  const id = process.env[`${prefix}_KEY_ID`];
  const secret = process.env[`${prefix}_KEY_SECRET`];
  const webhookSecret = process.env[`${prefix}_WEBHOOK_SECRET`];

  if (!id || !secret) {
    throw new Error(
      `${mode.toUpperCase()} Razorpay credentials are not configured.`
    );
  }

  return {
    mode,
    id,
    secret,
    webhookSecret: webhookSecret || '',
  };
}

export function getAdvancePercent(): number {
  const value = Number(process.env.ARENA_ADVANCE_PERCENT || 15);

  if (!Number.isFinite(value) || value < 1 || value > 100) {
    throw new Error('ARENA_ADVANCE_PERCENT must be between 1 and 100.');
  }

  return value;
}

export function arenaDb() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error('DATABASE_URL is not configured.');
  }

  if (!pool) {
    pool = new Pool({
      connectionString: url,
      ssl: url.includes('localhost')
        ? undefined
        : { rejectUnauthorized: false },
      max: 5,
    });
  }

  return pool;
}

export async function ensureArenaTables() {
  const db = arenaDb();

  await db.query(`
    CREATE TABLE IF NOT EXISTS arena_bookings (
      id UUID PRIMARY KEY,
      category TEXT NOT NULL CHECK (category IN ('sports', 'wedding')),
      facility TEXT NOT NULL,
      resource_unit TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      booking_date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      duration_hours INTEGER NOT NULL DEFAULT 1,
      amount_total INTEGER NOT NULL DEFAULT 0,
      advance_amount INTEGER NOT NULL DEFAULT 0,
      amount_paid INTEGER NOT NULL DEFAULT 0,
      payment_status TEXT NOT NULL DEFAULT 'created',
      booking_status TEXT NOT NULL DEFAULT 'pending',
      razorpay_order_id TEXT UNIQUE,
      razorpay_payment_id TEXT,
      razorpay_mode TEXT NOT NULL DEFAULT 'test',
      event_type TEXT,
      guest_count INTEGER,
      notes TEXT,
      payment_expires_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  // Safe migration for databases created before Razorpay mode support.
  await db.query(`
    ALTER TABLE arena_bookings
    ADD COLUMN IF NOT EXISTS razorpay_mode TEXT NOT NULL DEFAULT 'test'
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS arena_event_enquiries (
      id UUID PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      event_type TEXT NOT NULL,
      event_date DATE,
      guest_count INTEGER,
      message TEXT,
      quote_amount INTEGER,
      advance_amount INTEGER,
      quote_status TEXT NOT NULL DEFAULT 'requested',
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      booking_id UUID,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.query(`
    ALTER TABLE arena_event_enquiries
    ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT
  `);

  await db.query(`
    ALTER TABLE arena_event_enquiries
    ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT
  `);

  await db.query(`
    ALTER TABLE arena_event_enquiries
    ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid'
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS arena_package_purchases (
      id UUID PRIMARY KEY,
      package_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      amount INTEGER NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'created',
      razorpay_order_id TEXT UNIQUE,
      razorpay_payment_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.query(`
    ALTER TABLE arena_package_purchases
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS arena_settings (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS arena_bookings_availability_idx
    ON arena_bookings (
      booking_date,
      resource_unit,
      start_time,
      end_time
    )
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS arena_bookings_payment_expiry_idx
    ON arena_bookings (payment_status, payment_expires_at)
  `);
}

export const ARENA_FACILITIES = [
  {
    id: 'turf',
    label: 'Turf',
    units: ['Turf 1'],
    weekday: 1000,
    weekend: 1200,
  },
  {
    id: 'ground-day',
    label: 'Ground – Day',
    units: ['Ground 1'],
    weekday: 1600,
    weekend: 1600,
  },
  {
    id: 'ground-night',
    label: 'Ground – Night',
    units: ['Ground 1'],
    weekday: 2000,
    weekend: 2000,
  },
  {
    id: 'pickleball',
    label: 'Pickleball',
    units: ['Pickleball 1', 'Pickleball 2', 'Pickleball 3'],
    weekday: 800,
    weekend: 800,
  },
  {
    id: 'padelball',
    label: 'Padelball',
    units: ['Padelball 1'],
    weekday: 1000,
    weekend: 1000,
  },
  {
    id: 'cricket-machine',
    label: 'Cricket Bowling Machine',
    units: ['Cricket Bowling Machine 1'],
    weekday: 1000,
    weekend: 1000,
  },
] as const;

export function facilityPrice(facilityId: string, date: string): number {
  const facility = ARENA_FACILITIES.find(
    (item) => item.id === facilityId
  );

  if (!facility) {
    throw new Error('Choose a valid facility.');
  }

  if (facilityId === 'turf') {
    const day = new Date(`${date}T12:00:00+05:30`).getDay();

    return day === 0 || day === 6
      ? facility.weekend
      : facility.weekday;
  }

  return facility.weekday;
}

export function bookingEnd(start: string, hours: number): string {
  const [hour, minute] = start.split(':').map(Number);
  const total = hour * 60 + minute + hours * 60;

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    total > 1440
  ) {
    throw new Error('Invalid booking end time.');
  }

  if (total === 1440) {
    return '24:00';
  }

  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(
    total % 60
  ).padStart(2, '0')}`;
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

export function indiaToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function indiaTime(): string {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
}

export function newArenaId(): string {
  return randomUUID();
}

export const ARENA_PACKAGES = [
  {
    id: 'turf-30h',
    name: 'Turf Monthly',
    hours: 30,
    price: 24000,
  },
  {
    id: 'pickleball-30h',
    name: 'Pickleball Monthly',
    hours: 30,
    price: 18000,
  },
  {
    id: 'padelball-30h',
    name: 'Padelball Monthly',
    hours: 30,
    price: 24000,
  },
] as const;