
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
    src: '/images/gallery/originals/eden-gardens-01.jpg',
    title: 'Floodlit Turf Ground',
    tag: 'Turf & Lights',
    category: 'turf',
  },
  {
    src: '/images/gallery/originals/eden-gardens-02.jpg',
    title: 'Live Sports at Eden',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/originals/eden-gardens-03.jpg',
    title: 'The Multi Sports Club',
    tag: 'Facilities',
    category: 'facilities',
  },
  {
    src: '/images/gallery/originals/eden-gardens-04.jpg',
    title: 'Football Match',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/originals/eden-gardens-05.jpg',
    title: 'Cricket Practice',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/originals/eden-gardens-06.jpg',
    title: 'Night Turf & Floodlights',
    tag: 'Turf & Lights',
    category: 'turf',
  },
  {
    src: '/images/gallery/originals/eden-gardens-07.jpg',
    title: 'Team at Eden Gardens',
    tag: 'Sports',
    category: 'sports',
  },
  {
    src: '/images/gallery/originals/eden-gardens-08.jpg',
    title: 'Celebrations at Eden',
    tag: 'Facilities',
    category: 'facilities',
  },
  {
    src: '/images/gallery/originals/eden-gardens-09.jpg',
    title: 'Club Celebrations',
    tag: 'Facilities',
    category: 'facilities',
  },
  {
    src: '/images/gallery/originals/eden-gardens-10.jpg',
    title: 'Sports Team Gathering',
    tag: 'Sports',
    category: 'sports',
  },
];


const filters = [
  { value: 'all', label: 'All (10)' },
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
