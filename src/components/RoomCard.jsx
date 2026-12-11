import React from 'react';
import {
  AirVent,
  ChevronDown,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wind,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';
import BedSelector from './BedSelector';

export default function RoomCard({ room, isExpanded, onToggleExpand, aiMatch }) {
  const { activeRole, formatPrice, selectedBeds } = useHostel();
  const availableBeds = room.beds.filter((b) => b.status === 'available').length;
  const selectedInRoom = selectedBeds.filter((b) => b.roomId === room.id).length;

  return (
    <article
      className={`card-elevated overflow-hidden ${
        aiMatch?.isTopPick
          ? 'ring-2 ring-indigo-500/35 shadow-lg shadow-indigo-900/5'
          : ''
      }`}
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Image Column */}
        <div className="group relative h-56 overflow-hidden bg-stone-200 md:col-span-4 md:h-auto">
          <img
            src={room.image}
            alt={room.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />

          {/* Top Badges */}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-900 backdrop-blur-sm">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {room.rating.toFixed(1)}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
                room.ac
                  ? 'bg-teal-600/90 text-white'
                  : 'bg-stone-800/80 text-stone-100'
              }`}
            >
              {room.ac ? (
                <>
                  <AirVent className="h-3 w-3" /> AC
                </>
              ) : (
                <>
                  <Wind className="h-3 w-3" /> Non-AC
                </>
              )}
            </span>
          </div>

          {/* Floating Price Pill */}
          <div className="absolute bottom-3 left-3 rounded-xl bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur-sm">
            <span className="font-display text-base font-extrabold text-slate-900">
              {formatPrice(room.pricePerNight)}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {' '}
              / night
            </span>
          </div>
        </div>

        {/* Details Column */}
        <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-8">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-stone-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                    Room {room.code}
                  </span>
                  <span className="text-xs font-semibold text-teal-700">
                    {room.type}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500">{room.floor}</span>
                </div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                  {room.name}
                </h3>
              </div>

              {/* Availability & AI Recommended Pill */}
              <div className="flex flex-wrap items-center gap-2">
                {aiMatch?.isTopPick && (
                  <span className="ai-badge animate-fadeIn">
                    <Sparkles className="h-3 w-3" />
                    AI Recommended
                  </span>
                )}
                {selectedInRoom > 0 && (
                  <span className="rounded-full bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                    {selectedInRoom} selected
                  </span>
                )}
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    availableBeds > 0
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                      : 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20'
                  }`}
                >
                  {availableBeds > 0
                    ? `${availableBeds} bed${availableBeds > 1 ? 's' : ''} left`
                    : 'Sold out'}
                </span>
              </div>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {room.description}
            </p>

            {aiMatch && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-teal-50/50 to-emerald-50/60 px-3 py-2 text-xs font-semibold text-indigo-900">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <span>{aiMatch.reason}</span>
              </div>
            )}

            {/* Quick specs & tags */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5E4] bg-stone-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                <Users className="h-3.5 w-3.5 text-teal-600" />
                {room.genderPolicy}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5E4] bg-stone-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                <Maximize2 className="h-3.5 w-3.5 text-teal-600" />
                {room.sizeSqFt} sq.ft
              </span>
              {room.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-50/70 px-2.5 py-1 text-xs font-medium text-teal-800"
                >
                  <ShieldCheck className="h-3 w-3 text-teal-600" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E5E4] pt-4">
            <div className="text-xs text-slate-500">
              Monthly co-living plan from{' '}
              <span className="font-semibold text-slate-800">
                {formatPrice(room.monthlyRate)}/mo
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleExpand}
              className={
                isExpanded
                  ? 'btn-secondary px-4 py-2.5 text-xs font-semibold'
                  : 'btn-primary px-5 py-2.5 text-xs'
              }
            >
              <span>
                {isExpanded
                  ? 'Hide Bed Map'
                  : activeRole === 'admin'
                  ? 'Assign / Vacate Beds'
                  : 'Select Your Bed'}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-300 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Smooth Expandable Visual Bed Map */}
      <div
        className={`grid transition-all duration-300 ease-out ${
          isExpanded
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-[#E7E5E4] p-4 sm:p-6">
            <BedSelector room={room} />
          </div>
        </div>
      </div>
    </article>
  );
}
