export default function OrnamentalDivider({ label }: { label?: string }) {
  return (
    <div className="my-6 flex items-center gap-3">
      <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#c8922a] to-[#f2b705]" />
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rotate-45 bg-[#d9381e] border border-[#1a0b0c]" />
        {label ? (
          <span className="rounded-full border-2 border-[#1a0b0c] bg-[#f2b705] px-4 py-0.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1a0b0c]">
            {label}
          </span>
        ) : (
          <span className="h-3.5 w-3.5 rounded-full bg-[#f2b705] border-2 border-[#1a0b0c]" />
        )}
        <span className="h-2.5 w-2.5 rotate-45 bg-[#d9381e] border border-[#1a0b0c]" />
      </div>
      <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-[#c8922a] to-[#f2b705]" />
    </div>
  );
}
