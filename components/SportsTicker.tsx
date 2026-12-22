'use client';

import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const sports = [
  ['01','Cricket','🏏','Power every shot.'],
  ['02','Football','⚽','Own every moment.'],
  ['03','Basketball','🏀','Rise above the rim.'],
  ['04','Lawn Tennis','🎾','Find your winning angle.'],
  ['05','Hockey','🏑','Fast feet. Sharp play.'],
  ['06','Volleyball','🏐','Make every point count.'],
  ['07','Archery','🎯','Focus. Aim. Achieve.'],
  ['08','Karate','🥋','Strength with discipline.'],
  ['09','Kabaddi','🤼','Go all in.'],
];

export function SportsTicker() {
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const timer = window.setInterval(() => {
      const first = el.querySelector<HTMLElement>('.sports-ticker-card');
      if (!first) return;
      const styles = window.getComputedStyle(el);
      const gap = Number.parseFloat(styles.columnGap || styles.gap || '0') || 0;
      const step = first.getBoundingClientRect().width + gap;
      const halfway = el.scrollWidth / 2;
      if (el.scrollLeft + el.clientWidth >= halfway - step * .4) {
        el.scrollTo({ left: 0, behavior: 'instant' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="turf-highlights sports-ticker-section" aria-label="All nine sports at Eden Garden">
      <div className="turf-highlights-label">DISCOVER ALL 09 SPORTS</div>
      <div className="sports-ticker-viewport" ref={viewport}>
        <div className="sports-ticker-track">
          {[0,1].map(copy => (
            <div className="sports-ticker-set" key={copy} aria-hidden={copy === 1}>
              {sports.map(([number,name,emoji,tag]) => (
                <article className="sports-ticker-card" key={name}>
                  <span className="sports-ticker-number">{number}</span>
                  <span className="sports-ticker-emoji" aria-hidden="true">{emoji}</span>
                  <div className="sports-ticker-info">
                    <strong>{name}</strong>
                    <small>{tag}</small>
                  </div>
                  <Link href="/book" aria-label={`Book ${name}`} tabIndex={copy === 1 ? -1 : 0}>
                    <ArrowUpRight size={17}/>
                  </Link>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="sports-ticker-hint">AUTO-SCROLLS EVERY 2 SECONDS <span>→</span></div>
    </section>
  );
}
