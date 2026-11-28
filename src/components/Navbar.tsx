'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import LivingLedgerLogo from './LivingLedgerLogo';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/play', label: 'Play Online' },
  { href: '/story', label: 'Story' },
  { href: '/characters', label: 'Characters' },
  { href: '/how-to-play', label: 'How to Play' },
  { href: '/physical-edition', label: 'Physical Edition' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#4a0e17] border-b-2 border-[#1a0b0c] shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <LivingLedgerLogo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg border-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? 'border-[#1a0b0c] bg-[#f2b705] text-[#1a0b0c] shadow-[2px_2px_0_#1a0b0c]'
                    : 'border-transparent text-[#fbf2df] hover:border-[#c8922a] hover:bg-[#6b1220]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          className="md:hidden rounded-lg border-2 border-[#f2b705] bg-[#6b1220] p-2 text-[#f2b705]"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div className="ornate-strip" />

      {open && (
        <div className="md:hidden bg-[#4a0e17] border-b-2 border-[#1a0b0c] px-4 py-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block rounded-lg border-2 px-3 py-2 text-xs font-bold uppercase tracking-wider ${
                  active
                    ? 'border-[#1a0b0c] bg-[#f2b705] text-[#1a0b0c]'
                    : 'border-transparent text-[#fbf2df] hover:bg-[#6b1220]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
