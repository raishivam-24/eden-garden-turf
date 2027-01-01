
'use client';

import { useEffect, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Expand,
} from 'lucide-react';

type Photo = {
  src: string;
  title: string;
  tag: string;
  category: 'turf' | 'facilities' | 'sports';
};

const photos: Photo[] = [
  {
    src: '/images/gallery/eden-aerial.webp',
    title: 'Aerial Stadium View',
    tag: 'Turf & Lights',
    category: 'turf',
  },
  {
    src: '/images/gallery/turf-1-floodlit.webp',
    title: 'Turf 1 — Floodlit Pitch',
    tag: 'Turf & Lights',
    category: 'turf',
  },
  {
    src: '/images/gallery/turf-2-night.webp',
    title: 'Turf 2 — Night Match',
    tag: 'Turf & Lights',
    category: 'turf',
  },
  {
    src: '/images/gallery/clubhouse.webp',
    title: 'Clubhouse & Walkthrough',
    tag: 'Facilities',
    category: 'facilities',
  },
  {
    src: '/images/gallery/tmc-cafe.webp',
    title: 'TMC Refreshment Cafe',
    tag: 'Facilities',
    category: 'facilities',
  },
  {
    src: '/images/gallery/box-cricket.webp',
    title: 'Box Cricket Arena',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/football-5v5.webp',
    title: 'Football 5v5',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/basketball.webp',
    title: 'Basketball Court',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/lawn-tennis.webp',
    title: 'Lawn Tennis Court',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/hockey-turf.webp',
    title: 'Hockey Turf',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/volleyball.webp',
    title: 'Volleyball Ground',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/archery.webp',
    title: 'Archery Range',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/kabaddi-karate.webp',
    title: 'Kabaddi & Karate Zone',
    tag: 'Sports',
    category: 'sports',
  },
];

const filters = [
  { value: 'all', label: 'All (13)' },
  { value: 'turf', label: 'Turf & Lights' },
  { value: 'facilities', label: 'Facilities' },
  { value: 'sports', label: 'Sports' },
];

export function GallerySection() {
  const [active, setActive] = useState<number | null>(null);
  const [filter, setFilter] = useState('all');
  const [extraPhotos, setExtraPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    fetch('/api/gallery')
      .then((response) => {
        if (!response.ok) throw new Error('Gallery API failed');
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data.images)) {
          setExtraPhotos(data.images);
        }
      })
      .catch(() => {
        // Keep the default gallery if API is unavailable.
      });
  }, []);

  const allPhotos = [...photos, ...extraPhotos];

  const filteredPhotos =
    filter === 'all'
      ? allPhotos
      : allPhotos.filter((photo) => photo.category === filter);

  const current = active === null ? null : filteredPhotos[active];

  const changeImage = (direction: number) => {
    if (!filteredPhotos.length) return;

    setActive((previous) => {
      if (previous === null) return 0;

      return (
        (previous + direction + filteredPhotos.length) %
        filteredPhotos.length
      );
    });
  };

  const closeLightbox = () => setActive(null);

  return (
    <section
      id="gallery"
      className="arena-gallery-section section-pad"
    >
      <div className="arena-gallery-wrap">
        <div className="arena-gallery-head">
          <div>
            <span className="section-kicker">
              12,000 SQ FT · BILASPUR
            </span>

            <h2>
              ONE DESTINATION.
              <br />
              <em>EVERY GAME.</em>
            </h2>
          </div>

          <p>
            Discover premium sports facilities, floodlit turfs and
            dedicated courts. Play your favourite game, bring your
            team together and experience more at The Eden Gardens.
          </p>
        </div>

        <div className="arena-gallery-filters">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              className={
                filter === item.value ? 'active' : ''
              }
              onClick={() => {
                setFilter(item.value);
                setActive(null);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div
          className="arena-gallery-marquee"
          aria-label="Eden Garden Turf photo gallery"
          onMouseEnter={(event) =>
            event.currentTarget.classList.add('paused')
          }
          onMouseLeave={(event) =>
            event.currentTarget.classList.remove('paused')
          }
        >
          <div className="arena-gallery-marquee-track">
            {[...filteredPhotos, ...filteredPhotos].map(
              (photo, index) => (
                <button
                  type="button"
                  className="arena-gallery-card"
                  key={`${photo.title}-${index}`}
                  onClick={() =>
                    setActive(index % filteredPhotos.length)
                  }
                  aria-label={`View ${photo.title}`}
                >
                  <div className="arena-gallery-photo">
                    <img
                      src={photo.src}
                      alt={photo.title}
                      loading={index < filteredPhotos.length ? 'eager' : 'lazy'}
                    />

                    <span>
                      <Expand size={17} />
                    </span>
                  </div>

                  <div className="arena-gallery-caption">
                    <div>
                      <small>{photo.tag}</small>
                      <strong>{photo.title}</strong>
                    </div>

                    <ArrowUpRight size={18} />
                  </div>
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {current && (
        <div
          className="arena-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image preview"
          onClick={closeLightbox}
        >
          <div
            className="arena-lightbox-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="arena-lightbox-head">
              <div>
                <small>{current.tag}</small>
                <strong>{current.title}</strong>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close preview"
              >
                <X />
              </button>
            </div>

            <div className="arena-lightbox-image">
              <img src={current.src} alt={current.title} />

              <button
                type="button"
                className="prev"
                onClick={() => changeImage(-1)}
                aria-label="Previous image"
              >
                <ChevronLeft />
              </button>

              <button
                type="button"
                className="next"
                onClick={() => changeImage(1)}
                aria-label="Next image"
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
