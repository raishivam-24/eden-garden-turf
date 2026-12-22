'use client';

import { useEffect, useRef, useState } from 'react';

export function Turf3DView() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1500);

  useEffect(() => {
    const receiveHeight = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type !== 'eden-3d-pitch-height') return;
      const next = Number(event.data.height);
      if (Number.isFinite(next)) setHeight(Math.max(1100, Math.min(next, 3600)));
    };
    window.addEventListener('message', receiveHeight);
    return () => window.removeEventListener('message', receiveHeight);
  }, []);

  return (
    <section id="facilities" className="turf-3d-section">
      <div className="turf-3d-heading section-pad">
        <div className="section-kicker">THE MULTI SPORTS CLUB · 12,000 SQ FT</div>
        <h2>3D VIEW OF <em>TURF.</em></h2>
        <p>Explore the pitch, switch sports layouts, lighting and turf finishes in an interactive 3D view.</p>
      </div>
      <iframe
        ref={frame}
        title="Eden Garden Turf interactive 3D view"
        src="/3d-view-of-turf.html"
        className="turf-3d-frame"
        style={{ height }}
        loading="lazy"
        allow="autoplay"
      />
    </section>
  );
}
