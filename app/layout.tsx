import type { Metadata } from 'next';
import './globals.css';
import { SiteNav } from '@/components/SiteNav';
export const metadata: Metadata = { title:'The Eden Gardens | Sports, Weddings & Events', description:"Book turf, ground, pickleball and padelball facilities or enquire about weddings and events at The Eden Gardens, Bilaspur." };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><SiteNav/>{children}</body></html>}
