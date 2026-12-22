import { NextRequest,NextResponse } from 'next/server';
import { createAdminToken,validAdminCredentials } from '@/lib/admin';
export const runtime='nodejs';
export async function POST(req:NextRequest){try{const {username,password}=await req.json();if(!validAdminCredentials(String(username||''),String(password||'')))return NextResponse.json({error:'Invalid admin credentials.'},{status:401});const response=NextResponse.json({ok:true});response.cookies.set('eden_admin',createAdminToken(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:8*60*60});return response;}catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Login failed.'},{status:500});}}
