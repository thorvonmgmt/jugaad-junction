'use client';

import { FormEvent, useState } from 'react';
import { Bell, CheckCircle2, Package, QrCode, ScrollText, Sparkles } from 'lucide-react';

const BOX_CONTENTS = [
  {
    title: 'Illustrated Folding City Board',
    desc: 'Heavy-linen 32-space map of Nayapur featuring hand-drawn districts, stepwells, and railway sidings.',
  },
  {
    title: '4 Custom Wooden / Brass Tokens',
    desc: 'Handloom Shuttle (Meera), Steam Locomotive (Aarav), Stepwell Lamp (Kavya), and Spice Mortar (Kabir).',
  },
  {
    title: '20 Business Deeds & 40 Action Cards',
    desc: 'Thick matte-linen cards with Hindi titles, financial insights, and district colour coding.',
  },
  {
    title: 'Rupee Currency Tokens & 2 Dice',
    desc: 'Tactile heritage-inspired coin & note tokens for fast tabletop transactions.',
  },
  {
    title: 'Story-Driven Rulebook + QR Companion',
    desc: 'Includes Chapter 1 narrative booklet and a QR code linking directly to the digital Business Insights companion.',
  },
];

export default function PhysicalEditionPage() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    setMessage('');

    try {
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, city }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMessage(data.error || 'Could not register email.');
      } else {
        setStatus('success');
        setMessage(data.message);
        setEmail('');
        setName('');
        setCity('');
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-14">
      <section className="ledger-card rounded-2xl p-6 sm:p-8 grid gap-10 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#1a0b0c] bg-[#f2b705] px-3.5 py-1 text-xs font-bold text-[#1a0b0c]">
            <Package className="h-3.5 w-3.5 text-[#d9381e]" />
            <span>Upcoming Tabletop Release — Not Yet on Sale</span>
          </div>
          <h1 className="font-display text-4xl text-[#4a0e17] sm:text-5xl">
            Jugaad Junction: Physical Collector’s Edition
          </h1>
          <p className="text-base leading-relaxed text-[#523235]">
            Designed from day one to share identical rules between screen and dining table. Gather
            family and friends around an illustrated folding map of Bharat, wooden route markers,
            and linen-finish Headline & Action Cards.
          </p>
        </div>

        <div className="md:col-span-5">
          <div className="peacock-textile-bg rounded-2xl border-2 border-[#1a0b0c] p-5 shadow-[6px_6px_0_#1a0b0c]">
            <div className="aspect-[4/3] rounded-xl border-2 border-[#f2b705] bg-[#4a0e17] flex flex-col items-center justify-center p-6 text-center">
              <ScrollText className="h-10 w-10 text-[#f2b705] mb-2" />
              <p className="font-display text-2xl text-[#f2b705]">JUGAAD JUNCTION</p>
              <p className="text-xs uppercase tracking-[0.2em] text-[#fbf2df] mt-1">
                Tabletop Edition · Box Prototype
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#1a0b0c] bg-[#f2b705] px-3 py-1 text-[11px] font-bold text-[#1a0b0c]">
                <QrCode className="h-3 w-3" />
                <span>Includes Digital Companion QR</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What's Inside the Box */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1c1917]">What’s Inside the Box</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BOX_CONTENTS.map((item) => (
            <div key={item.title} className="ledger-card rounded-xl p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-[#b84a2e]">
                <Sparkles className="h-4 w-4 shrink-0" />
                <h3 className="font-display font-bold text-[#1c1917]">{item.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-[#57534e]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Notification Signup */}
      <section className="ledger-card rounded-2xl p-6 sm:p-10 bg-[#fffdf8]">
        <div className="max-w-2xl space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b84a2e]">
            <Bell className="h-4 w-4" />
            <span>Launch Notification List</span>
          </div>
          <h2 className="font-display text-3xl font-bold text-[#1c1917]">
            Be the first to know when the physical edition opens.
          </h2>
          <p className="text-sm text-[#57534e]">
            Leave your email below. We will only write to announce print-run availability and
            playtest editions—no spam, and no payment is collected here.
          </p>

          {status === 'success' ? (
            <div className="rounded-xl border border-[#2d6a4f]/30 bg-[#eef6f1] p-4 flex items-start gap-3 text-sm text-[#2d6a4f]">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Registered on the Dispatch List</p>
                <p className="text-xs mt-0.5">{message}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Your Name (optional)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-lg border border-[#ded3be] bg-[#faf6ee] px-3.5 py-2.5 text-sm text-[#1c1917] outline-none focus:border-[#b84a2e]"
                />
                <input
                  type="text"
                  placeholder="City (optional)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-lg border border-[#ded3be] bg-[#faf6ee] px-3.5 py-2.5 text-sm text-[#1c1917] outline-none focus:border-[#b84a2e]"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 rounded-lg border border-[#ded3be] bg-[#faf6ee] px-3.5 py-2.5 text-sm text-[#1c1917] outline-none focus:border-[#b84a2e]"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="rounded-lg bg-[#b84a2e] px-6 py-2.5 text-sm font-semibold text-[#faf6ee] hover:bg-[#9f3d24] disabled:opacity-60"
                >
                  {status === 'submitting' ? 'Saving...' : 'Notify Me'}
                </button>
              </div>
              {status === 'error' && <p className="text-xs text-red-700">{message}</p>}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
