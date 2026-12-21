import { BookingForm } from '@/components/BookingForm';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
export const metadata={title:'Book a Ground | Eden Garden Turf'};
export default function BookPage(){return <main className="booking-page"><div className="booking-intro"><Link href="/" className="back-link"><ArrowLeft size={16}/> Back to Eden Garden</Link><div className="section-kicker">YOUR GAME STARTS HERE</div><h1>BOOK YOUR<br/><em>GROUND.</em></h1><p>Choose one of our two independently bookable grounds, select your sport and reserve a time that works for your team.</p><div className="booking-trust"><ShieldCheck size={18}/> Each ground has its own live slot availability.</div></div><BookingForm/><div className="booking-help">Need help? Call <a href="tel:+918889500007">+91 8889500007</a> · Beside Hotel Red Diamond, Torwa, Bilaspur</div></main>}
