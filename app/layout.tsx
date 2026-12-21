import type { Metadata } from 'next';
import './globals.css';
import { SiteNav } from '@/components/SiteNav';
export const metadata: Metadata = { title:'Eden Garden Turf | The Multi Sports Club', description:"Book your sports ground at Eden Garden Turf, Bilaspur. Cricket, football and more across two independent grounds." };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><SiteNav/>{children}</body></html>}
