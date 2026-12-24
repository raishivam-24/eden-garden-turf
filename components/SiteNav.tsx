'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (pathname.startsWith('/admin')) return null;
  const links = [{href:'/#sports',label:'Sports'},{href:'/#booking',label:'Book Sports'},{href:'/#events',label:'Weddings & Events'},{href:'/#contact',label:'Location'}];
  return <header className="site-nav"><Link href="/" className="brand-lockup" aria-label="The Eden Gardens home"><img className="brand-logo" src="/images/eden-sports-logo.svg" alt="The Eden Gardens Sports logo"/><span><b>THE EDEN GARDENS</b><small>SPORTS · WEDDINGS · EVENTS</small></span></Link><nav className="desktop-links">{links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</nav><Link className="nav-cta" href="/book">Book a ground <ArrowUpRight size={16}/></Link><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button>{open&&<nav className="mobile-links">{links.map(l=><Link key={l.href} href={l.href} onClick={()=>setOpen(false)}>{l.label}</Link>)}<Link href="/book" onClick={()=>setOpen(false)}>Book a ground ↗</Link></nav>}</header>;
}
