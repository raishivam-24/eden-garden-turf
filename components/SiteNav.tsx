
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname.startsWith('/admin')) return null;

  const isEventsPage = pathname.startsWith('/events');

  const links = isEventsPage
    ? [
        { href: '/', label: 'Home' },
        { href: '/events#events', label: 'Weddings & Events' },
      ]
    : [
        { href: '/#sports', label: 'Sports' },
        { href: '/#booking', label: 'Book Sports' },
        { href: '/events', label: 'Weddings & Events' },
        { href: '/#contact', label: 'Location' },
      ];

  return (
    <header className={`site-nav ${isEventsPage ? 'events-site-nav' : ''}`}>
      <Link href="/" className="brand-lockup" aria-label="The Eden Gardens home">
        <img
          className="brand-logo"
          src={
            isEventsPage
              ? '/images/eden-weddings-logo.svg'
              : '/images/eden-sports-logo.svg'
          }
          alt={isEventsPage ? 'Eden Weddings logo' : 'Eden Sports logo'}
        />
        <span>
          <b>THE EDEN GARDENS</b>
          <small>
            {isEventsPage ? 'WEDDINGS · EVENTS' : 'SPORTS · WEDDINGS · EVENTS'}
          </small>
        </span>
      </Link>

      <nav className="desktop-links">
        {links.map((link) => (
          <Link href={link.href} key={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>

      <Link className="nav-cta" href={isEventsPage ? '/events#events' : '/book'}>
        {isEventsPage ? 'Enquire Now' : 'Book a ground'}
        <ArrowUpRight size={16} />
      </Link>

      <button
        className="mobile-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
        aria-expanded={open}
      >
        {open ? <X /> : <Menu />}
      </button>

      {open && (
        <nav className="mobile-links">
          {links.map((link) => (
            <Link href={link.href} key={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link
            href={isEventsPage ? '/events#events' : '/book'}
            onClick={() => setOpen(false)}
          >
            {isEventsPage ? 'Enquire Now ↗' : 'Book a ground ↗'}
          </Link>
        </nav>
      )}
    </header>
  );
}
