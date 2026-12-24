
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { EventsBookingSection } from '@/components/EventsBookingSection';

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
