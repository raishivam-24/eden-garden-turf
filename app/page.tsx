'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, Phone, Instagram } from 'lucide-react';
import { motion } from 'framer-motion';
import { StadiumScene } from '@/components/StadiumScene';
import { Turf3DView } from '@/components/Turf3DView';
import { BookingForm } from '@/components/BookingForm';
const sports=[['01','Cricket','🏏','Power every shot.'],['02','Football','⚽','Own every moment.'],['03','Basketball','🏀','Rise above the rim.'],['04','Lawn Tennis','🎾','Find your winning angle.'],['05','Hockey','🏑','Fast feet. Sharp play.'],['06','Volleyball','🏐','Make every point count.'],['07','Archery','🎯','Focus. Aim. Achieve.'],['08','Karate','🥋','Strength with discipline.'],['09','Kabaddi','🤼','Go all in.']];
const images=['/images/turf-main.jpg','/images/sports-action.jpg','/images/tmc-cafe.jpg'];
export default function Home(){const root=useRef<HTMLElement>(null);const sportsTrack=useRef<HTMLDivElement>(null);useEffect(()=>{const track=sportsTrack.current;if(!track)return;const timer=window.setInterval(()=>{const card=track.querySelector<HTMLElement>('.sport-card');if(!card)return;const gap=Number.parseFloat(getComputedStyle(track).columnGap||getComputedStyle(track).gap||'0')||0;const step=card.getBoundingClientRect().width+gap;const max=track.scrollWidth-track.clientWidth;if(track.scrollLeft>=max-step*.5)track.scrollTo({left:0,behavior:'smooth'});else track.scrollBy({left:step,behavior:'smooth'});},2000);return()=>window.clearInterval(timer)},[]);useEffect(()=>{let ctx: { revert: () => void } | undefined;import('gsap').then(({gsap})=>{import('gsap/ScrollTrigger').then(({ScrollTrigger})=>{gsap.registerPlugin(ScrollTrigger);ctx=gsap.context(()=>{gsap.utils.toArray<HTMLElement>('.reveal').forEach(el=>gsap.fromTo(el,{y:42,opacity:0},{y:0,opacity:1,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 86%'}}));},root);});});return()=>ctx?.revert()},[]);return <main ref={root}>
<section className="hero">
  <div className="hero-scene"><StadiumScene/></div>
  <div className="hero-shade"/>
  <div className="hero-copy">
    <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.9}}>
      A whole world of sport, energy and good times — all under one roof.
    </motion.p>
    <div className="hero-actions">
      <a href="#sports" className="button button-outline">Explore the turf <ArrowDown size={17}/></a>
      <Link href="/book" className="button button-lime">Book now <ArrowUpRight size={18}/></Link>
    </div>
  </div>
</section>
<section id="sports" className="sports-section section-pad"><div className="section-head reveal"><div><div className="section-kicker">FIND YOUR GAME</div><h2>ALL PLAY.<br/><em>NO LIMITS.</em></h2></div><p>Nine ways to move, compete, learn and enjoy. Pick your sport and make the space yours.</p></div><div className="sports-grid" ref={sportsTrack}>{sports.map(([n,name,emoji,tag])=><motion.article whileHover={{y:-8,scale:1.015}} className="sport-card reveal" data-number={n} key={name}><span className="sport-num">{n}</span><span className="sport-emoji">{emoji}</span><h3>{name}</h3><p>{tag}</p><Link href="/book" aria-label={`Book ${name}`}>Book this sport <ArrowUpRight size={15}/></Link></motion.article>)}</div></section>
<Turf3DView/><section id="booking" className="inline-booking-section"><div className="inline-booking-heading"><div className="section-kicker">2 TURFS · 1 EXTRA GROUND · BILASPUR</div><h2>BOOK YOUR <em>ARENA.</em></h2><p>Choose your ground, game and time. Check live availability and send your booking request.</p><div className="inline-booking-meta"><span>06:00 AM – 11:00 PM</span><a href="tel:+918889500007">+91 8889500007</a></div></div><BookingForm/></section>
<section className="gallery-section section-pad"><div className="section-head reveal"><div><div className="section-kicker">INSIDE EDEN GARDEN</div><h2>THE PLACE.<br/><em>THE ENERGY.</em></h2></div><p>Real moments from the club. Add your approved turf and facility photographs to the image slots.</p></div><div className="gallery-grid">{images.map((src,i)=><div className={`gallery-image gallery-${i+1}`} key={src}><div className="image-placeholder"><span>IMAGE SLOT 0{i+1}</span><small>{['Main turf view','Sports in action','TMC Cafe & facilities'][i]}</small></div></div>)}</div></section>
<section id="location" className="location-section section-pad"><div className="location-copy reveal"><div className="section-kicker">COME FIND US</div><h2>YOUR NEXT<br/><em>GAME IS HERE.</em></h2><p><MapPin size={17}/> Beside Hotel Red Diamond, Deorikurd, Torwa, Bilaspur, Chhattisgarh – 495001.</p><a href="https://www.google.com/maps/search/?api=1&query=Beside+Hotel+Red+Diamond+Deorikurd+Torwa+Bilaspur+Chhattisgarh+495001" target="_blank" rel="noreferrer" className="text-link">Open in Google Maps <ArrowUpRight size={16}/></a></div><div className="contact-panel reveal"><span>BOOKINGS & ENQUIRIES</span><a href="tel:+918889500007"><Phone size={18}/> +91 8889500007</a><a href="https://www.instagram.com/eden_garden_turf/" target="_blank" rel="noreferrer"><Instagram size={18}/> @eden_garden_turf</a><Link href="/book" className="button button-lime">Reserve your slot <ArrowRight size={18}/></Link></div></section>
<section className="final-cta section-pad"><div className="final-orbit"/><div className="section-kicker reveal">YOUR GAME. YOUR TIME. YOUR TURF.</div><h2 className="reveal">READY TO<br/><em>OWN THE GAME?</em></h2><Link href="/book" className="button button-lime reveal">Book your ground now <ArrowUpRight size={18}/></Link></section>
<footer className="site-footer"><Link href="/" className="brand-lockup"><span className="brand-mark">EG</span><span><b>EDEN GARDEN</b><small>THE MULTI SPORTS CLUB</small></span></Link><span>© {new Date().getFullYear()} EDEN GARDEN TURF · BILASPUR</span><a href="https://www.instagram.com/eden_garden_turf/" target="_blank" rel="noreferrer">INSTAGRAM ↗</a></footer>
</main>}
