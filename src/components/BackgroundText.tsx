'use client';

import { usePathname } from 'next/navigation';

export default function BackgroundText() {
  const pathname = usePathname();

  // Determine the text to show based on the current path
  let text = '';

  if (pathname === '/') text = 'WELCOME';
  else if (pathname === '/dashboard') text = 'DASHBOARD';
  else if (pathname === '/leads') text = 'LEADS';
  else if (pathname === '/my-leads') text = 'MY LEADS';
  else if (pathname === '/agents') text = 'AGENTS';
  else if (pathname === '/analytics') text = 'ANALYTICS';
  else if (pathname === '/follow-ups') text = 'FOLLOW UPS';
  else if (pathname.startsWith('/leads/')) text = 'LEAD DETAILS';
  else if (pathname === '/login') text = 'LOGIN';
  else if (pathname === '/register') text = 'REGISTER';

  if (!text) return null;

  return (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none -z-10 flex items-center justify-center w-full overflow-hidden select-none">
      <span className="text-[30vw] sm:text-[38vw] font-black uppercase tracking-tighter text-white opacity-[0.03] whitespace-nowrap">
        {text}
      </span>
    </div>
  );
}
