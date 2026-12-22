'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, Instagram, MessageCircle, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { StadiumScene } from '@/components/StadiumScene';
import { Turf3DView } from '@/components/Turf3DView';
import { BookingForm } from '@/components/BookingForm';
import { GallerySection } from '@/components/GallerySection';
import { LocationContactSection } from '@/components/LocationContactSection';
import { EventsBookingSection } from '@/components/EventsBookingSection';

const sports=[['01','Cricket','🏏','Power every shot.'],['02','Football','⚽','Own every moment.'],['03','Basketball','🏀','Rise above the rim.'],['04','Lawn Tennis','🎾','Find your winning angle.'],['05','Hockey','🏑','Fast feet. Sharp play.'],['06','Volleyball','🏐','Make every point count.'],['07','Archery','🎯','Focus. Aim. Achieve.'],['08','Karate','🥋','Strength with discipline.'],['09','Kabaddi','🤼','Go all in.']];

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
<div className="eden-feature-strip" aria-label="Eden Garden Turf highlights"><div className="eden-feature-track"><div className="eden-feature-group">{[['12,000 SQ FT','Spacious turf'],['9 SPORTS','One destination'],['2 TURF GROUNDS','More game time'],['06 AM – 11 PM','Daily play hours'],['TMC CAFE','Refresh & relax'],['EVENT LAWN','Celebrate together'],['STADIUM LIGHTS','Play after sunset']].map(([title,desc])=><div className="eden-feature-item" key={title}><span>{title}</span><small>{desc}</small><i>✦</i></div>)}</div><div className="eden-feature-group" aria-hidden="true">{[['12,000 SQ FT','Spacious turf'],['9 SPORTS','One destination'],['2 TURF GROUNDS','More game time'],['06 AM – 11 PM','Daily play hours'],['TMC CAFE','Refresh & relax'],['EVENT LAWN','Celebrate together'],['STADIUM LIGHTS','Play after sunset']].map(([title,desc])=><div className="eden-feature-item" key={title}><span>{title}</span><small>{desc}</small><i>✦</i></div>)}</div></div></div>
<section id="sports" className="sports-section section-pad"><div className="section-head reveal"><div><div className="section-kicker">FIND YOUR GAME</div><h2>ALL PLAY.<br/><em>NO LIMITS.</em></h2></div><p>Nine ways to move, compete, learn and enjoy. Pick your sport and make the space yours.</p></div><div className="sports-grid" ref={sportsTrack}>{sports.map(([n,name,emoji,tag])=><motion.article whileHover={{y:-8,scale:1.015}} className="sport-card reveal" data-number={n} key={name}><span className="sport-num">{n}</span><span className="sport-emoji">{emoji}</span><h3>{name}</h3><p>{tag}</p><Link href="/book" aria-label={`Book ${name}`}>Book this sport <ArrowUpRight size={15}/></Link></motion.article>)}</div></section>
<Turf3DView/>
<section id="booking" className="inline-booking-section"><div className="inline-booking-heading"><div className="section-kicker">2 TURFS · 1 EXTRA GROUND · BILASPUR</div><h2>BOOK YOUR <em>ARENA.</em></h2><p>Choose your ground, game and time. Check live availability and send your booking request.</p><div className="inline-booking-meta"><span>06:00 AM – 11:00 PM</span><a href="tel:+918889500007">+91 8889500007</a></div></div><BookingForm/></section>
<GallerySection/>
<LocationContactSection/>
<EventsBookingSection/>
<footer className="eden-site-footer">
  <div className="eden-footer-main">
    <div className="eden-footer-brand">
      <Link href="/" className="brand-lockup"><span className="brand-mark">EG</span><span><b>EDEN GARDEN TURF</b><small>THE MULTI SPORTS CLUB</small></span></Link>
      <p>Chhattisgarh’s Biggest Turf. A place to play, compete and make every game count.</p>
      <div className="eden-footer-socials">
        <a href="https://www.instagram.com/eden_garden_turf/" target="_blank" rel="noopener noreferrer" aria-label="Follow Eden Garden Turf on Instagram"><Instagram size={19}/><span className="eden-social-tooltip">Instagram</span></a>
        <a href="https://wa.me/918889500007" target="_blank" rel="noopener noreferrer" aria-label="Chat with Eden Garden Turf on WhatsApp"><MessageCircle size={19}/><span className="eden-social-tooltip">WhatsApp</span></a>
        <a href="https://www.google.com/maps/search/?api=1&query=Beside+Hotel+Red+Diamond+Deorikurd+Torwa+Bilaspur+Chhattisgarh+495001" target="_blank" rel="noopener noreferrer" aria-label="Find Eden Garden Turf on Google Maps"><MapPin size={19}/><span className="eden-social-tooltip">Location</span></a>
      </div>
    </div>
    <div className="eden-footer-column">
      <h3>SPORTS &amp; ACTIVITIES</h3>
      <div className="eden-footer-sports">{sports.map(([,name])=><a href="#sports" key={name}>{name}</a>)}</div>
    </div>
    <div className="eden-footer-column">
      <h3>CONTACT</h3>
      <a href="tel:+918889500007">+91 8889500007</a>
      <a href="https://wa.me/918889500007" target="_blank" rel="noopener noreferrer">WhatsApp Enquiry</a>
      <a href="https://www.instagram.com/eden_garden_turf/" target="_blank" rel="noopener noreferrer">@eden_garden_turf</a>
    </div>
    <div className="eden-footer-column eden-footer-location">
      <h3>LOCATION</h3>
      <p>Beside Hotel Red Diamond, Deorikurd, Torwa, Bilaspur, Chhattisgarh – 495001.</p>
      <a className="eden-footer-map-link" href="https://www.google.com/maps/search/?api=1&query=Beside+Hotel+Red+Diamond+Deorikurd+Torwa+Bilaspur+Chhattisgarh+495001" target="_blank" rel="noopener noreferrer">OPEN IN GOOGLE MAPS <ArrowUpRight size={14}/></a>
    </div>
  </div>
  <div className="eden-footer-bottom"><span>© {new Date().getFullYear()} EDEN GARDEN TURF · BILASPUR</span><span>THE MULTI SPORTS CLUB</span></div>
</footer>
</main>}
