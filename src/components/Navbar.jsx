import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  KeyRound,
  LayoutDashboard,
  Menu,
  Shield,
  X,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Building2, end: true },
  { to: '/rooms', label: 'Rooms & Beds', icon: BedDouble },
  { to: '/book', label: 'Book & Check-In', icon: CalendarCheck },
  { to: '/my-stay', label: 'My Stay', icon: KeyRound },
  { to: '/admin', label: 'Warden Admin', icon: LayoutDashboard },
];

export default function Navbar() {
  const { currency, setCurrency, selectedBeds } = useHostel();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 glass-nav transition-all duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-md shadow-teal-600/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            <Shield className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
              Haven<span className="text-teal-600">Stay</span>
            </span>
            <p className="text-[11px] font-medium text-slate-500">
              Indiranagar · Co-Living
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 rounded-2xl border border-[#E7E5E4]/80 bg-stone-100/70 p-1 lg:flex"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-teal-700 shadow-sm ring-1 ring-slate-900/5'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {to === '/book' && selectedBeds.length > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-600 px-1 text-[10px] font-bold text-white">
                  {selectedBeds.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Currency Switcher */}
          <div
            role="group"
            aria-label="Select currency"
            className="flex items-center rounded-xl border border-[#E7E5E4] bg-white p-0.5 text-xs font-semibold shadow-sm"
          >
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={`rounded-lg px-2.5 py-1 transition-all duration-200 ${
                currency === 'INR'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`rounded-lg px-2.5 py-1 transition-all duration-200 ${
                currency === 'USD'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              $ USD
            </button>
          </div>

          <Link
            to="/rooms"
            className="hidden sm:inline-flex btn-primary px-4 py-2 text-xs"
          >
            Reserve a Bed
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7E5E4] bg-white text-slate-700 transition hover:bg-stone-50 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fadeIn border-t border-[#E7E5E4] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-teal-50 text-teal-700 ring-1 ring-teal-600/20'
                      : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                {to === '/book' && selectedBeds.length > 0 && (
                  <span className="rounded-full bg-teal-600 px-2 py-0.5 text-xs text-white">
                    {selectedBeds.length} selected
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
