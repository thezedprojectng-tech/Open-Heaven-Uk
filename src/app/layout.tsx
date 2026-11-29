import type { Metadata } from 'next';
import { Fraunces, Manrope, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-manrope',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Open Heavens Christian Centre | Church in Edgware, London',
    template: '%s | Open Heavens Christian Centre',
  },
  description:
    'Open Heavens Christian Centre is a registered UK charity (No. 1138247) and Bible-believing Christian church in Edgware, London. Join us for Sunday celebration and community outreach.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  icons: {
    icon: [
      { url: '/the-redeemed-christian-church-of-god.webp', type: 'image/webp' },
    ],
    apple: [
      { url: '/the-redeemed-christian-church-of-god.webp', sizes: '180x180', type: 'image/webp' },
    ],
    shortcut: '/the-redeemed-christian-church-of-god.webp',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-paper text-ink font-body antialiased">
        {children}
      </body>
    </html>
  );
}
