
'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  MessageCircle,
  MapPin,
  Instagram,
} from 'lucide-react';
import { motion } from 'framer-motion';

import { Turf3DView } from '@/components/Turf3DView';
import { ArenaBookingSection } from '@/components/ArenaBookingSection';
import { ArenaPackagesSection } from '@/components/ArenaPackagesSection';
import { GallerySection } from '@/components/GallerySection';
import { LocationContactSection } from '@/components/LocationContactSection';
import { SportsHero } from '@/components/SportsHero';

const sports = [
  {
    number: '01',
    name: 'Turf',
    description: 'One dedicated turf facility.',
    image: '/images/sports/turf.webp',
  },
  {
    number: '02',
    name: 'Ground',
    description: 'Day and night sports sessions.',
    image: '/images/sports/ground.webp',
  },
  {
    number: '03',
    name: 'Pickleball',
    description: 'Three dedicated pickleball courts.',
    image: '/images/sports/pickleball.webp',
  },
  {
    number: '04',
    name: 'Padelball',
    description: 'A dedicated padelball court.',
    image: '/images/sports/padelball.webp',
  },
  {
    number: '05',
    name: 'Cricket Bowling Machine',
    description: 'Exclusive bowling machine practice.',
    image: '/images/sports/bowling-machine.webp',
  },
];

const instagramUrl =
  'https://www.instagram.com/eden_garden_turf?evlk=eXM1ZG0zd3pxczk0';

const mapUrl =
  'https://www.google.com/maps/search/?api=1&query=The+Eden+Gardens+Near+Deorikurd+Mod+Main+Road+Torwa+Bilaspur+Chhattisgarh';

export default function Home() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;

    import('gsap').then(({ gsap }) => {
      import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
            gsap.fromTo(
              el,
              { y: 42, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 86%',
                },
              }
            );
          });
        }, root);
      });
    });

    return () => ctx?.revert();
  }, []);

  return (
    <main ref={root}>
      <SportsHero />

      <div
        className="eden-feature-strip"
        aria-label="Eden Garden Turf highlights"
      >
        <div className="eden-feature-track">
          {[1, 2].map((copy) => (
            <div
              className="eden-feature-group"
              key={copy}
              aria-hidden={copy === 2}
            >
              {[
                ['24 HOURS', 'Open every day'],
                ['1 TURF', 'Dedicated turf'],
                ['1 GROUND', 'Day & night sessions'],
                ['3 PICKLEBALL COURTS', 'More game time'],
                ['1 PADELBALL COURT', 'Play and compete'],
                ['CRICKET MACHINE', 'Dedicated practice'],
                ['WEDDINGS & EVENTS', 'Celebrate together'],
              ].map(([title, desc]) => (
                <div className="eden-feature-item" key={title}>
                  <span>{title}</span>
                  <small>{desc}</small>
                  <i>✦</i>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      
<section id="sports" className="sports-section section-pad">
  <div className="section-head reveal">
    <div>
      <div className="section-kicker">FIND YOUR GAME</div>
      <h2>
        ALL PLAY.
        <br />
        <em>NO LIMITS.</em>
      </h2>
    </div>

    <p>
      Explore our sports facilities, choose a time and book online.
    </p>
  </div>

  <div className="sports-marquee">
    <div className="sports-marquee-track">
      {[0, 1].map((group) => (
        <div
          className="sports-marquee-group"
          key={group}
          aria-hidden={group === 1}
        >
          {sports.map((sport) => (
            <motion.article
              key={`${group}-${sport.number}`}
              className="sport-card"
              whileHover={{ y: -6 }}
            >
              <div className="sport-card-image">
                <img
                  src={sport.image}
                  alt={
                    group === 0
                      ? `${sport.name} at Eden Garden Turf`
                      : ''
                  }
                  loading="lazy"
                />
                <span className="sport-num">{sport.number}</span>
              </div>

              <div className="sport-card-content">
                <h3>{sport.name}</h3>
                <p>{sport.description}</p>

                <Link href="/book">
                  Book this sport
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      ))}
    </div>
  </div>
</section>


      <Turf3DView />

      <section id="booking" className="inline-booking-section">
        <div className="inline-booking-heading">
          <div className="section-kicker">
            SPORTS FACILITIES · OPEN 24 HOURS
          </div>

          <h2>
            BOOK YOUR <em>FACILITY.</em>
          </h2>

          <p>
            Choose your facility, date and time. Pay securely online with
            Razorpay.
          </p>

          <div className="inline-booking-meta">
            <span>OPEN 24 HOURS · 7 DAYS</span>
            <a href="tel:+918889500007">Shubham · 8889500007</a>
          </div>
        </div>

        <ArenaBookingSection />
      </section>

      <ArenaPackagesSection />
      <GallerySection/>

      <LocationContactSection />

      <section className="eden-events-cta section-pad">
        <div>
          <span className="section-kicker">
            THE EDEN GARDENS · CELEBRATIONS
          </span>

          <h2>
            PLAN YOUR <em>SPECIAL DAY.</em>
          </h2>

          <p>
            Explore our wedding and event venue and send an enquiry to our
            events team.
          </p>

          <Link className="button button-lime" href="/events">
            Weddings & Events Enquiry <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="eden-site-footer">
        <div className="eden-footer-main">
          {/* Brand and social links */}
          <div className="eden-footer-brand">
            <Link href="/" className="brand-lockup">
              <img
                className="brand-logo"
                src="/images/eden-sports-logo.svg"
                alt="The Eden Gardens Sports logo"
              />

              <span>
                <b>THE EDEN GARDENS</b>
                <small>SPORTS · WEDDINGS · EVENTS</small>
              </span>
            </Link>

            <p>
              Sports, recreation, weddings and events — all in one destination.
            </p>

            <div className="eden-footer-socials">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow The Eden Gardens on Instagram"
              >
                <Instagram size={19} />
                <span className="eden-social-tooltip">Instagram</span>
              </a>

              <a
                href="https://wa.me/918889500007"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Eden Gardens on WhatsApp"
              >
                <MessageCircle size={19} />
                <span className="eden-social-tooltip">WhatsApp</span>
              </a>

              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Find Eden Gardens on Google Maps"
              >
                <MapPin size={19} />
                <span className="eden-social-tooltip">Location</span>
              </a>
            </div>
          </div>

          {/* Sports and activities */}
          <div className="eden-footer-column">
            <h3>SPORTS &amp; ACTIVITIES</h3>

            <div className="eden-footer-sports">
              {sports.map((sport) => (
                <a href="#sports" key={sport.name}>
                  {sport.name}
                </a>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="eden-footer-column">
            <h3>CONTACT</h3>

            <a href="tel:+918889500007">
              Shubham · 8889500007
            </a>

            <a href="tel:+918982270000">
              Sumit · 8982270000
            </a>

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram · @eden_garden_turf
            </a>
          </div>

          {/* Location */}
          <div className="eden-footer-column eden-footer-location">
            <h3>LOCATION</h3>

            <p>
              The Eden Gardens, Near Deorikurd Mod, Main Road Torwa,
              Bilaspur, Chhattisgarh.
            </p>

            <a
              className="eden-footer-map-link"
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              OPEN IN GOOGLE MAPS <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="eden-footer-bottom">
          <span>
            © {new Date().getFullYear()} THE EDEN GARDENS · BILASPUR
          </span>

          <span>THE MULTI SPORTS CLUB</span>
        </div>
      </footer>
    </main>
  );
}
