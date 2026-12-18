import type { ReactNode } from 'react';

/**
 * Phone-sized story container.
 * Mobile: full-bleed, full dynamic viewport height.
 * Desktop: centered "device" with rounded corners floating on an ambient backdrop.
 */
export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center md:py-6">
      <main className="bg-night-sky relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col overflow-hidden md:min-h-0 md:h-[min(92dvh,880px)] md:rounded-[2.75rem] md:border md:border-white/10 md:shadow-[0_0_80px_rgba(255,183,3,0.12),0_30px_80px_rgba(0,0,0,0.6)]">
        {children}
      </main>
    </div>
  );
}
