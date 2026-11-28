import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans, Yatra_One } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const yatra = Yatra_One({
  variable: '--font-yatra',
  subsets: ['latin'],
  weight: '400',
});

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Jugaad Junction — Connect Bharat. Build Your Empire.',
  description:
    'A story-driven Indian strategy board game about connecting cities, railways, ports, and heritage businesses across Bharat.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${yatra.variable} ${playfair.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col carpet-bg text-[#1a0b0c]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
