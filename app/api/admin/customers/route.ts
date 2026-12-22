import {NextResponse} from 'next/server';
import {adminDb,isAdmin} from '@/lib/admin';
export const runtime='nodejs';
export async function GET(){if(!await isAdmin())return NextResponse.json({error:'Unauthorized'},{status:401});try{const {rows}=await adminDb().query(`SELECT customer_name AS name,phone,MAX(email) AS email,COUNT(*)::int AS "bookingCount",MAX(created_at) AS "lastBooking",COUNT(*) FILTER(WHERE status='confirmed')::int AS confirmed FROM turf_bookings GROUP BY customer_name,phone ORDER BY MAX(created_at) DESC LIMIT 1000`);return NextResponse.json({customers:rows});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Unable to load customers.'},{status:503});}}
