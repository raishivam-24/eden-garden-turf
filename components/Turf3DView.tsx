
'use client';

import { useEffect, useRef, useState } from 'react';

export function Turf3DView() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1450);

  useEffect(() => {
    const updateHeight = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== 'eden-3d-pitch-height') return;

      const nextHeight = Number(event.data.height);

      if (!Number.isFinite(nextHeight) || nextHeight <= 0) return;

      setHeight(Math.min(Math.max(Math.ceil(nextHeight), 700), 3000));
    };

    window.addEventListener('message', updateHeight);

    return () => {
      window.removeEventListener('message', updateHeight);
    };
  }, []);

  return (
    <section id="facilities" className="turf-3d-section">
      <iframe
        ref={frame}
        title="Eden Garden Turf interactive 3D configurator"
        src="/3d-view-of-turf.html"
        className="turf-3d-frame"
        style={{ height: `${height}px` }}
        scrolling="no"
        loading="eager"
        allow="autoplay"
      />
    </section>
  );
}
