'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, Phone, Instagram, Zap, ShieldCheck, Trophy, Coffee } from 'lucide-react';
import { motion } from 'framer-motion';
import { StadiumScene } from '@/components/StadiumScene';
const sports=[['01','Cricket','🏏','Power every shot.'],['02','Football','⚽','Own every moment.'],['03','Basketball','🏀','Rise above the rim.'],['04','Lawn Tennis','🎾','Find your winning angle.'],['05','Hockey','🏑','Fast feet. Sharp play.'],['06','Volleyball','🏐','Make every point count.'],['07','Archery','🎯','Focus. Aim. Achieve.'],['08','Karate','🥋','Strength with discipline.'],['09','Kabaddi','🤼','Go all in.']];
const images=['/images/turf-main.jpg','/images/sports-action.jpg','/images/tmc-cafe.jpg'];
export default function Home(){const root=useRef<HTMLElement>(null);useEffect(()=>{let ctx: { revert: () => void } | undefined;import('gsap').then(({gsap})=>{import('gsap/ScrollTrigger').then(({ScrollTrigger})=>{gsap.registerPlugin(ScrollTrigger);ctx=gsap.context(()=>{gsap.utils.toArray<HTMLElement>('.reveal').forEach(el=>gsap.fromTo(el,{y:42,opacity:0},{y:0,opacity:1,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 86%'}}));},root);});});return()=>ctx?.revert()},[]);return <main ref={root}>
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
<section className="turf-highlights" aria-label="Eden Garden Turf highlights">
  <div className="turf-highlights-label">THE EDEN GARDEN EXPERIENCE</div>
  <div className="turf-marquee" role="region" aria-label="Turf highlights scrolling horizontally">
    <div className="turf-marquee-track">
      <div className="turf-marquee-group">
        <span><strong>12,000</strong> SQ FT OF SPORT</span><i/>
        <span><strong>09</strong> SPORTS TO PLAY</span><i/>
        <span><strong>02</strong> INDEPENDENT GROUNDS</span><i/>
        <span><strong>TMC</strong> CAFE & REFRESHMENTS</span><i/>
        <span><strong>ONLINE</strong> SLOT BOOKING</span><i/>
        <span><strong>BILASPUR</strong> CHHATTISGARH</span><i/>
      </div>
      <div className="turf-marquee-group" aria-hidden="true">
        <span><strong>12,000</strong> SQ FT OF SPORT</span><i/>
        <span><strong>09</strong> SPORTS TO PLAY</span><i/>
        <span><strong>02</strong> INDEPENDENT GROUNDS</span><i/>
        <span><strong>TMC</strong> CAFE & REFRESHMENTS</span><i/>
        <span><strong>ONLINE</strong> SLOT BOOKING</span><i/>
        <span><strong>BILASPUR</strong> CHHATTISGARH</span><i/>
      </div>
    </div>
  </div>
</section>
<section id="sports" className="sports-section section-pad"><div className="section-head reveal"><div><div className="section-kicker">FIND YOUR GAME</div><h2>ALL PLAY.<br/><em>NO LIMITS.</em></h2></div><p>Nine ways to move, compete, learn and enjoy. Pick your sport and make the space yours.</p></div><div className="sports-grid">{sports.map(([n,name,emoji,tag])=><motion.article whileHover={{y:-8,scale:1.015}} className="sport-card reveal" key={name}><span className="sport-num">{n}</span><span className="sport-emoji">{emoji}</span><h3>{name}</h3><p>{tag}</p><Link href="/book" aria-label={`Book ${name}`}>Book this sport <ArrowUpRight size={15}/></Link></motion.article>)}</div></section>
<section id="facilities" className="facilities-section section-pad"><div className="section-kicker reveal">MADE FOR THE MOMENT</div><h2 className="reveal">PLAY HARD.<br/><em>FEEL AT HOME.</em></h2><div className="facility-grid"><article className="facility-card facility-large reveal"><div className="facility-art">12K<span>SQ FT</span></div><div><b>Room to play</b><p>A 12,000 SQ FT multi-sports destination built for movement and memories.</p></div></article><article className="facility-card reveal"><Trophy/><b>Multiple sports</b><p>Your favourite games, together in one destination.</p></article><article className="facility-card reveal"><Coffee/><b>TMC Cafe</b><p>Take a break, recharge and enjoy time off the field.</p></article><article className="facility-card reveal"><ShieldCheck/><b>Built for play</b><p>A dedicated sports environment for friends, teams and families.</p></article><article className="facility-card reveal"><Zap/><b>Easy booking</b><p>Choose your ground, date and available time slot online.</p></article></div></section>
<section className="gallery-section section-pad"><div className="section-head reveal"><div><div className="section-kicker">INSIDE EDEN GARDEN</div><h2>THE PLACE.<br/><em>THE ENERGY.</em></h2></div><p>Real moments from the club. Add your approved turf and facility photographs to the image slots.</p></div><div className="gallery-grid">{images.map((src,i)=><div className={`gallery-image gallery-${i+1}`} key={src}><div className="image-placeholder"><span>IMAGE SLOT 0{i+1}</span><small>{['Main turf view','Sports in action','TMC Cafe & facilities'][i]}</small></div></div>)}</div></section>
<section id="location" className="location-section section-pad"><div className="location-copy reveal"><div className="section-kicker">COME FIND US</div><h2>YOUR NEXT<br/><em>GAME IS HERE.</em></h2><p><MapPin size={17}/> Beside Hotel Red Diamond, Deorikurd, Torwa, Bilaspur, Chhattisgarh – 495001.</p><a href="https://www.google.com/maps/search/?api=1&query=Beside+Hotel+Red+Diamond+Deorikurd+Torwa+Bilaspur+Chhattisgarh+495001" target="_blank" rel="noreferrer" className="text-link">Open in Google Maps <ArrowUpRight size={16}/></a></div><div className="contact-panel reveal"><span>BOOKINGS & ENQUIRIES</span><a href="tel:+918889500007"><Phone size={18}/> +91 8889500007</a><a href="https://www.instagram.com/eden_garden_turf/" target="_blank" rel="noreferrer"><Instagram size={18}/> @eden_garden_turf</a><Link href="/book" className="button button-lime">Reserve your slot <ArrowRight size={18}/></Link></div></section>
<section className="final-cta section-pad"><div className="final-orbit"/><div className="section-kicker reveal">YOUR GAME. YOUR TIME. YOUR TURF.</div><h2 className="reveal">READY TO<br/><em>OWN THE GAME?</em></h2><Link href="/book" className="button button-lime reveal">Book your ground now <ArrowUpRight size={18}/></Link></section>
<footer className="site-footer"><Link href="/" className="brand-lockup"><span className="brand-mark">EG</span><span><b>EDEN GARDEN</b><small>THE MULTI SPORTS CLUB</small></span></Link><span>© {new Date().getFullYear()} EDEN GARDEN TURF · BILASPUR</span><a href="https://www.instagram.com/eden_garden_turf/" target="_blank" rel="noreferrer">INSTAGRAM ↗</a></footer>
</main>}
