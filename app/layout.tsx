import type { Metadata } from 'next';
import {
  Monoton,
  Audiowide,
  VT323,
  Major_Mono_Display,
  Space_Mono,
} from 'next/font/google';
import './globals.css';

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-space-mono',
  display: 'swap',
});
const monoton = Monoton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-monoton',
  display: 'swap',
});
const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-audiowide',
  display: 'swap',
});
const vt323 = VT323({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-vt323',
  display: 'swap',
});
const majorMono = Major_Mono_Display({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-major-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Sunset Cruise — A Yacht Rock Adventure',
  description:
    'A choose-your-own-adventure fundraiser for Mustaches for Kids Omaha. Smooth yacht rock sounds, AI-narrated story, sunset vibes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={[
          spaceMono.variable,
          monoton.variable,
          audiowide.variable,
          vt323.variable,
          majorMono.variable,
        ].join(' ')}
      >
        {children}
      </body>
    </html>
  );
}
