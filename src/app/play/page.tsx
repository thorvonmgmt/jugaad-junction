import { Suspense } from 'react';
import GameClient from '@/components/game/GameClient';

async function PlayInner({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const params = await searchParams;
  return <GameClient initialRoomCode={params.room} />;
}

export default function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#78716c]">
          Opening Nayapur Ledger...
        </div>
      }
    >
      <PlayInner searchParams={searchParams} />
    </Suspense>
  );
}
