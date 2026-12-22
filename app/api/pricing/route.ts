import {NextResponse} from 'next/server';
import {adminDb,ensureAdminTables} from '@/lib/admin';
export const runtime='nodejs';
export async function GET(){try{await ensureAdminTables();const {rows}=await adminDb().query('SELECT key,value FROM turf_settings');return NextResponse.json({pricing:Object.fromEntries(rows.map(x=>[x.key,x.value]))},{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({pricing:{'Ground 1':1200,'Ground 2':1000,'Extra Ground':800}});}}
