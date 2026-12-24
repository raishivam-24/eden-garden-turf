import { Pool } from 'pg';
import { randomUUID } from 'node:crypto';

let pool:Pool|undefined;
export function arenaDb(){
  const url=process.env.DATABASE_URL;
  if(!url) throw new Error('DATABASE_URL is not configured.');
  if(!pool) pool=new Pool({connectionString:url,ssl:url.includes('localhost')?undefined:{rejectUnauthorized:false},max:5});
  return pool;
}
export async function ensureArenaTables(){
  const db=arenaDb();
  await db.query(`CREATE TABLE IF NOT EXISTS arena_bookings(
    id UUID PRIMARY KEY, category TEXT NOT NULL CHECK(category IN ('sports','wedding')),
    facility TEXT NOT NULL, resource_unit TEXT NOT NULL, customer_name TEXT NOT NULL,
    phone TEXT NOT NULL, email TEXT, booking_date DATE NOT NULL, start_time TIME NOT NULL,
    end_time TIME NOT NULL, duration_hours INTEGER NOT NULL DEFAULT 1,
    amount_total INTEGER NOT NULL DEFAULT 0, advance_amount INTEGER NOT NULL DEFAULT 0,
    amount_paid INTEGER NOT NULL DEFAULT 0, payment_status TEXT NOT NULL DEFAULT 'created',
    booking_status TEXT NOT NULL DEFAULT 'pending', razorpay_order_id TEXT UNIQUE,
    razorpay_payment_id TEXT, event_type TEXT, guest_count INTEGER, notes TEXT,
    payment_expires_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await db.query(`CREATE TABLE IF NOT EXISTS arena_event_enquiries(
    id UUID PRIMARY KEY, customer_name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT,
    event_type TEXT NOT NULL, event_date DATE, guest_count INTEGER, message TEXT,
    quote_amount INTEGER, advance_amount INTEGER, quote_status TEXT NOT NULL DEFAULT 'requested',
    razorpay_order_id TEXT, razorpay_payment_id TEXT, payment_status TEXT NOT NULL DEFAULT 'unpaid',
    booking_id UUID, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await db.query('ALTER TABLE arena_event_enquiries ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT');
  await db.query('ALTER TABLE arena_event_enquiries ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT');
  await db.query("ALTER TABLE arena_event_enquiries ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid'");
  await db.query(`CREATE TABLE IF NOT EXISTS arena_package_purchases(
    id UUID PRIMARY KEY,package_id TEXT NOT NULL,customer_name TEXT NOT NULL,phone TEXT NOT NULL,
    email TEXT,amount INTEGER NOT NULL,payment_status TEXT NOT NULL DEFAULT 'created',
    razorpay_order_id TEXT UNIQUE,razorpay_payment_id TEXT,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await db.query(`CREATE TABLE IF NOT EXISTS arena_settings(
    key TEXT PRIMARY KEY,value JSONB NOT NULL,updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  await db.query('CREATE INDEX IF NOT EXISTS arena_bookings_availability_idx ON arena_bookings(booking_date,resource_unit,start_time,end_time)');
}
export const ARENA_FACILITIES=[
  {id:'turf',label:'Turf',units:['Turf 1'],weekday:1000,weekend:1200},
  {id:'ground-day',label:'Ground – Day',units:['Ground 1'],weekday:1600,weekend:1600},
  {id:'ground-night',label:'Ground – Night',units:['Ground 1'],weekday:2000,weekend:2000},
  {id:'pickleball',label:'Pickleball',units:['Pickleball 1','Pickleball 2','Pickleball 3'],weekday:800,weekend:800},
  {id:'padelball',label:'Padelball',units:['Padelball 1'],weekday:1000,weekend:1000},
  {id:'cricket-machine',label:'Cricket Bowling Machine',units:['Cricket Bowling Machine 1'],weekday:1000,weekend:1000}
] as const;
export function facilityPrice(facilityId:string,date:string){
  const f=ARENA_FACILITIES.find(x=>x.id===facilityId);
  if(!f) throw new Error('Choose a valid facility.');
  const day=new Date(date+'T12:00:00+05:30').getDay();
  return day===0||day===6?f.weekend:f.weekday;
}
export function bookingEnd(start:string,hours:number){
  const [h,m]=start.split(':').map(Number);const total=h*60+m+hours*60;
  return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
}
export function isValidDate(date:string){
  return /^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date+'T00:00:00Z'));
}
export function indiaToday(){
  return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
}
export function indiaTime(){
  return new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
}
export function newArenaId(){return randomUUID();}
export const ARENA_PACKAGES=[
  {id:'turf-30h',name:'Turf Monthly',hours:30,price:24000},
  {id:'pickleball-30h',name:'Pickleball Monthly',hours:30,price:18000},
  {id:'padelball-30h',name:'Padelball Monthly',hours:30,price:24000}
] as const;
