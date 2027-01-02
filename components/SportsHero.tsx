
'use client';

import Image from 'next/image';

const sports = [
  { name: 'Cricket', image: '/images/hero/cricket-night-match.png' },
  { name: 'Football', image: '/images/hero/football-night-match.png' },
  { name: 'Kabaddi', image: '/images/hero/kabaddi-night-match.png' },
  { name: 'Pickleball', image: '/images/hero/pickleball-night-match.png' },
  { name: 'Tennis', image: '/images/hero/tennis-night-match.png' },
  { name: 'Volleyball', image: '/images/hero/volleyball-night-match.png' },
];

export function SportsHero() {
  const images = [...sports, ...sports];

  return (
    <section className="sports-hero">

      <div className="sports-background">
        <div className="sports-background-track">
          {images.map((sport, index) => (
            <div className="sports-background-image" key={`${sport.name}-${index}`}>
              <Image
                src={sport.image}
                alt={sport.name}
                fill
                priority={index < 2}
                sizes="100vw"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="sports-hero-overlay" />

      <div className="sports-hero-content">
        <span className="sports-hero-kicker">
          THE EDEN GARDEN TURF · SPORTS · EVENTS
        </span>

        <h1>
          ONE ARENA.
          <br />
          <span>EVERY SPORT.</span>
        </h1>

        <p>
          Play harder. Compete together. Experience every game
          under the lights at Eden Garden Turf.
        </p>

        <a href="/book" className="sports-hero-btn">
          BOOK YOUR GAME ↗
        </a>
      </div>

      <div className="sports-hero-bottom">
        <span>CRICKET · FOOTBALL · TENNIS</span>
        <span>OPEN 24 HOURS</span>
        <span>VOLLEYBALL · PICKLEBALL · KABADDI</span>
      </div>

    </section>
  );
}
