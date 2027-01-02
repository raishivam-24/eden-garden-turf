
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteNav } from '@/components/SiteNav';

const siteUrl = 'https://theedengarden.in';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: 'The Eden Gardens | Multi-Sport Turf & Wedding Venue in Bilaspur',
    template: '%s | The Eden Gardens',
  },

  description:
    'Discover The Eden Gardens in Bilaspur, Chhattisgarh. Explore turf, cricket, pickleball, padelball, sports facilities and wedding event venue bookings.',

  applicationName: 'The Eden Gardens',

  keywords: [
    'The Eden Gardens Bilaspur',
    'turf booking in Bilaspur',
    'sports ground in Bilaspur',
    'cricket turf Bilaspur',
    'pickleball Bilaspur',
    'padelball Bilaspur',
    'wedding lawn Bilaspur',
    'wedding venue Bilaspur',
    'event venue Bilaspur',
    'sports facility Bilaspur',
  ],

  alternates: {
    canonical: '/',
  },

  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'The Eden Gardens',
    title: 'The Eden Gardens | Sports, Weddings & Events',
    description:
      'Book sports facilities, turf sessions and explore wedding and event venues at The Eden Gardens, Bilaspur.',
    images: [
      {
        url: '/images/sports/turf.webp',
        width: 1200,
        height: 630,
        alt: 'The Eden Gardens sports turf',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'The Eden Gardens | Sports, Weddings & Events',
    description:
      'Explore sports facilities, turf bookings and wedding venues in Bilaspur.',
    images: ['/images/sports/turf.webp'],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
