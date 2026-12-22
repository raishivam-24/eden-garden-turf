export const SPORTS = ['Cricket','Football','Basketball','Lawn Tennis','Hockey','Volleyball','Archery','Karate','Kabaddi'] as const;
export type Sport = typeof SPORTS[number];
export type Ground = 'Ground 1' | 'Ground 2' | 'Extra Ground';
export type Booking = { id:string; ground:Ground; sport:Sport; customerName:string; phone:string; email?:string; players:number; bookingDate:string; startTime:string; endTime:string; status:'confirmed'|'pending'; createdAt:string };
export function buildSlots(open='06:00',close='23:00',duration=60){const toMin=(s:string)=>{const [h,m]=s.split(':').map(Number);return h*60+m};const fmt=(v:number)=>`${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;const slots:string[]=[];for(let t=toMin(open);t+duration<=toMin(close);t+=duration)slots.push(fmt(t));return slots;}
