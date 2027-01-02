import { NextRequest, NextResponse } from 'next/server';
import { arenaDb, ensureArenaTables, ARENA_PACKAGES, newArenaId } from '@/lib/arena';
export const runtime = 'nodejs';
export async function POST(req: NextRequest) { try { await ensureArenaTables(); const b = await req.json(); const pkg = ARENA_PACKAGES.find(x => x.id === b.packageId); const name = String(b.name || '').trim(), phone = String(b.phone || '').replace(/\D/g, '').slice(-10), email = String(b.email || '').trim(); if (!pkg || name.length < 2 || ! /^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: 'Choose a package and enter valid customer details.' }, { status: 400 });
const paymentMode = process.env.RAZORPAY_MODE || 'test';

const keyId =
  paymentMode === 'live'
    ? process.env.RAZORPAY_LIVE_KEY_ID
    : process.env.RAZORPAY_TEST_KEY_ID;

const secret =
  paymentMode === 'live'
    ? process.env.RAZORPAY_LIVE_KEY_SECRET
    : process.env.RAZORPAY_TEST_KEY_SECRET;

if (!keyId || !secret) {
  throw new Error(`Razorpay ${paymentMode} credentials are not configured.`);
}
 const id = newArenaId(); const response = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(keyId + ':' + secret).toString('base64'), 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: pkg.price * 100, currency: 'INR', receipt: 'pkg_' + id.replace(/-/g, '').slice(0, 24), notes: { package_id: pkg.id, customer: name } }) }); const order = await response.json(); if (!response.ok) throw new Error(order.error?.description || 'Could not create package payment order.'); await arenaDb().query('INSERT INTO arena_package_purchases(id,package_id,customer_name,phone,email,amount,payment_status,razorpay_order_id) VALUES($1,$2,$3,$4,$5,$6,\'created\',$7)', [id, pkg.id, name, phone, email || null, pkg.price, order.id]); return NextResponse.json({ purchaseId: id, orderId: order.id, keyId, amount: order.amount, currency: order.currency, package: pkg, customer: { name, phone, email } }); } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not start package checkout.' }, { status: 503 }); } }

