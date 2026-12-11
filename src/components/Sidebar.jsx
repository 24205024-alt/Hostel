import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BedDouble,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Home,
  KeyRound,
  LayoutDashboard,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { activeRole, selectedBeds } = useHostel();

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/rooms', label: 'Rooms & Live Beds', icon: BedDouble },
    ...(activeRole === 'guest'
      ? [
          {
            to: '/book',
            label: 'Book & Check-In',
            icon: CalendarCheck,
            badge: selectedBeds.length > 0 ? selectedBeds.length : null,
          },
          { to: '/my-stay', label: 'My Stay & Pass', icon: KeyRound },
        ]
      : [
          {
            to: '/admin',
            label: 'Warden Command Center',
            icon: LayoutDashboard,
            end: true,
          },
          {
            to: '/admin/residents',
            label: 'Resident Directory & Dues',
            icon: Users,
          },
        ]),
  ];

  const renderLinks = (isMobile = false) => (
    <nav aria-label="Sidebar Navigation" className="flex-1 space-y-1.5 px-3 py-4">
      {navItems.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={isMobile ? onCloseMobile : undefined}
          className={({ isActive }) =>
            `group flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
              isActive
                ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-600 shadow-sm'
                : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900 border-l-4 border-transparent'
            }`
          }
        >
          <span className="flex items-center gap-3 min-w-0">
            <Icon className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && (
              <span className="truncate">{label}</span>
            )}
          </span>
          {(!collapsed || isMobile) && badge && (
            <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white">
              {badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-stone-200 bg-white/90 backdrop-blur-sm transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
          {!collapsed && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {activeRole === 'admin' ? 'Staff Workspace' : 'Guest Menu'}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-slate-500 transition hover:bg-stone-100 hover:text-slate-900 active:scale-95"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderLinks(false)}

        {!collapsed && (
          <div className="m-3 rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5 text-[11px] text-slate-600">
            <p className="font-display font-bold text-slate-900">
              {activeRole === 'admin' ? 'Warden Mode Active' : 'Guest Mode Active'}
            </p>
            <p className="mt-0.5 leading-relaxed text-slate-500">
              {activeRole === 'admin'
                ? 'Full access to occupancy, rent dues & complaint queue.'
                : 'Browse rooms, pick bunks, and manage your stay.'}
            </p>
          </div>
        )}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm animate-fadeIn"
          />
          <aside className="relative z-10 flex h-full w-72 flex-col bg-white shadow-2xl animate-slideInLeft">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white">
                  <Shield className="h-4 w-4" />
                </div>
                <span className="font-display text-base font-extrabold text-slate-900">
                  Haven<span className="text-teal-600">Stay</span>
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close mobile menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(true)}
          </aside>
        </div>
      )}
    </>
  );
}
