'use client';

import { useEffect, useRef, useState } from 'react';

export function Turf3DView() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(620);

  useEffect(() => {
    const updateHeight = () => {
      setHeight(window.innerWidth <= 640 ? 540 : 620);
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);

    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  return (
    <section id="facilities" className="turf-3d-section">
      <iframe
        ref={frame}
        title="Eden Garden Turf interactive 3D view"
        src="/3d-view-of-turf.html"
        className="turf-3d-frame"
        style={{ height }}
        loading="eager"
        allow="autoplay"
      />
    </section>
  );
}