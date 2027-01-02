
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { EventsBookingSection } from '@/components/EventsBookingSection';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wedding Lawn & Event Venue in Bilaspur',
  description:
    'Plan weddings, receptions, celebrations and special events at The Eden Gardens, Bilaspur. Contact us for venue availability and booking enquiries.',
  alternates: {
    canonical: '/events',
  },
  openGraph: {
    title: 'Wedding Lawn & Event Venue | The Eden Gardens',
    description:
      'Explore wedding and event venue bookings at The Eden Gardens, Bilaspur, Chhattisgarh.',
    url: 'https://theedengarden.in/events',
    type: 'website',
  },
};

export default function EventsPage() {
  return (
    <main className="events-page">
      <div className="events-page-brand">
        <Link href="/" aria-label="Back to The Eden Gardens homepage">
          <ArrowLeft size={17} />
          Back to Sports & Home
        </Link>
      </div>

      <EventsBookingSection />
    </main>
  );
}
