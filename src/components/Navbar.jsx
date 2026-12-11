import React from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  Shield,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';

export default function Navbar({ onOpenMobileSidebar }) {
  const {
    activeRole,
    setActiveRole,
    setIsAiDrawerOpen,
    currency,
    setCurrency,
  } = useHostel();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-stone-200">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Mobile Sidebar Toggle + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation sidebar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 transition hover:bg-stone-50 active:scale-95 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-md shadow-teal-600/20 transition-transform duration-300 group-hover:scale-105">
              <Shield className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                Haven<span className="text-teal-600">Stay</span>
              </span>
              <p className="hidden sm:block text-[11px] font-medium text-slate-500">
                Indiranagar · AI Co-Living
              </p>
            </div>
          </Link>
        </div>

        {/* Center/Right: Interactive Role Switcher Pill, AI Trigger, Currency, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Interactive Role Switcher Pill */}
          <div
            role="group"
            aria-label="Switch active role"
            className="relative flex items-center rounded-full border border-stone-200 bg-stone-100 p-1"
          >
            <div
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-all duration-300 ease-out ${
                activeRole === 'admin'
                  ? 'translate-x-full bg-gradient-to-r from-indigo-600 to-teal-600 shadow-sm'
                  : 'translate-x-0 bg-white shadow-sm'
              }`}
            />
            <button
              type="button"
              onClick={() => setActiveRole('guest')}
              className={`relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors duration-200 ${
                activeRole === 'guest' ? 'text-teal-700' : 'text-slate-500'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Guest / Resident</span>
              <span className="sm:hidden">Guest</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('admin')}
              className={`relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors duration-200 ${
                activeRole === 'admin' ? 'text-white' : 'text-slate-500'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Warden / Admin</span>
              <span className="sm:hidden">Admin</span>
            </button>
          </div>

          {/* Quick AI Co-Pilot Trigger */}
          <button
            type="button"
            onClick={() => setIsAiDrawerOpen(true)}
            className="btn-ai px-3 py-2 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden md:inline">AI Co-Pilot</span>
          </button>

          {/* Currency Switcher */}
          <div className="hidden sm:flex items-center rounded-xl border border-stone-200 bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={`rounded-lg px-2 py-1 transition ${
                currency === 'INR'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              ₹
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`rounded-lg px-2 py-1 transition ${
                currency === 'USD'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              $
            </button>
          </div>

          {/* User Profile Badge */}
          <div className="hidden md:flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1 pl-1.5 pr-3">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                activeRole === 'admin'
                  ? 'bg-gradient-to-br from-indigo-600 to-teal-600'
                  : 'bg-gradient-to-br from-teal-600 to-emerald-500'
              }`}
            >
              {activeRole === 'admin' ? 'MK' : 'AS'}
            </div>
            <span className="text-xs font-semibold text-slate-700">
              {activeRole === 'admin' ? 'Meenakshi K.' : 'Aarav S.'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
