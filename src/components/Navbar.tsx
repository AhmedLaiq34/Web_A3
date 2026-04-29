'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Phone,
  LogOut,
  Menu,
  X,
  BarChart3,
  Home,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const adminLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/leads', label: 'Leads', icon: ClipboardList },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/agents', label: 'Agents', icon: Users },
  ];

  const agentLinks = [
    { href: '/my-leads', label: 'My Leads', icon: ClipboardList },
    { href: '/follow-ups', label: 'Follow-ups', icon: Phone },
  ];

  const links = user.role === 'admin' ? adminLinks : agentLinks;

  return (
    <nav className="sticky top-0 z-50 bg-[#09090B] border-b-2 border-[#3F3F46]">
      <div className="max-w-[95vw] mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-3">
            <Link href={user.role === 'admin' ? '/dashboard' : '/my-leads'} className="flex items-center gap-2">
              <div className="h-8 w-8 bg-[#DFE104] flex items-center justify-center">
                <Home className="h-4 w-4 text-black" />
              </div>
              <span className="font-bold text-xl uppercase tracking-tighter">CRM</span>
            </Link>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 font-bold uppercase tracking-tight text-sm transition-all duration-300 ${
                    isActive
                      ? 'bg-[#DFE104] text-black'
                      : 'text-[#FAFAFA] hover:text-black hover:bg-[#DFE104]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
            <div className="flex items-center gap-3 ml-4 pl-4 border-l-2 border-[#3F3F46]">
              <div className="text-right">
                <p className="text-sm font-bold uppercase tracking-tight">{user.name}</p>
                <p className="text-xs text-[#A1A1AA] uppercase tracking-widest">{user.role}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 hover:bg-[#DFE104] hover:text-black transition-all duration-300"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 hover:bg-[#DFE104] hover:text-black transition-all duration-300"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>
      {mobileOpen && (
        <div className="md:hidden border-t-2 border-[#3F3F46]">
          <div className="px-2 py-3 space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 px-4 py-3 font-bold uppercase tracking-tight text-sm ${
                    isActive
                      ? 'bg-[#DFE104] text-black'
                      : 'text-[#FAFAFA]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
            <button
              onClick={logout}
              className="flex items-center gap-2 w-full px-4 py-3 font-bold uppercase tracking-tight text-sm text-[#DFE104]"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}