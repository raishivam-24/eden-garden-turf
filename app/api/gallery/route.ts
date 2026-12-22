import {NextResponse} from 'next/server';
import {adminDb,ensureAdminTables} from '@/lib/admin';
export const runtime='nodejs';
export async function GET(){try{await ensureAdminTables();const {rows}=await adminDb().query('SELECT id,title,image_url AS src,category AS tag FROM turf_gallery_images ORDER BY sort_order,created_at DESC');return NextResponse.json({images:rows.map(x=>({...x,category:x.tag==='Sports'?'sports':x.tag==='Turf & Lights'?'turf':'facilities'}))},{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({images:[]});}}
