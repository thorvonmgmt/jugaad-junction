import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-auto bg-[#2e070d] text-[#fbf2df]">
      <div className="ornate-strip" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-xl text-[#f2b705]">Jugaad Junction</p>
          <p className="mt-1 max-w-md text-xs text-[#e5cfb0]">
            “Connect Bharat. Build Your Empire. Every city has a story. Every connection has a value.”
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-xs font-bold uppercase tracking-wider">
          <Link href="/play" className="text-[#fbf2df] hover:text-[#f2b705]">
            Play Online
          </Link>
          <Link href="/story" className="text-[#fbf2df] hover:text-[#f2b705]">
            Story
          </Link>
          <Link href="/characters" className="text-[#fbf2df] hover:text-[#f2b705]">
            Characters
          </Link>
          <Link href="/how-to-play" className="text-[#fbf2df] hover:text-[#f2b705]">
            Rules
          </Link>
          <Link href="/physical-edition" className="text-[#f2b705] hover:underline">
            Physical Edition
          </Link>
        </div>
      </div>
    </footer>
  );
}
