
'use client';

export function Turf3DView() {
  return (
    <section id="facilities" className="turf-3d-section">
      <iframe
        title="Eden Garden Turf interactive 3D view"
        src="/3d-view-of-turf.html"
        className="turf-3d-frame"
        scrolling="no"
        loading="eager"
        allow="autoplay"
      />
    </section>
  );
}
