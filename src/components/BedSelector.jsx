import React from 'react';
import { BedSingle, Check, Lock, Sparkles, Sun } from 'lucide-react';
import { useHostel } from '../context/HostelContext';

export default function BedSelector({ room }) {
  const {
    activeRole,
    selectedBeds,
    toggleBedSelection,
    toggleBedOccupancyAdmin,
    formatPrice,
  } = useHostel();
  const isAdmin = activeRole === 'admin';

  const isSelected = (bedId) =>
    selectedBeds.some((item) => item.bedId === bedId);

  const availableCount = room.beds.filter((b) => b.status === 'available').length;

  return (
    <div className="rounded-2xl border border-[#E7E5E4] bg-stone-50/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5E4] pb-3.5">
        <div>
          <h4 className="font-display text-sm font-bold text-slate-900">
            Interactive Bed Map · Room {room.code}
          </h4>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? `Warden Mode: Click any bed to assign or vacate (${availableCount} of ${room.beds.length} open)`
              : `Click any available bunk to reserve your exact spot (${availableCount} of ${room.beds.length} open)`}
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-teal-500/60 bg-white" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-teal-600 ring-2 ring-teal-500/40" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-stone-300 bg-stone-200" />
            Occupied
          </span>
        </div>
      </div>

      {/* Floor schematic hints */}
      <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Sun className="h-3.5 w-3.5 text-amber-500" />
          Natural Window Side
        </span>
        <span>Door & En-Suite Corridor →</span>
      </div>

      {/* Bed Grid */}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {room.beds.map((bed) => {
          const occupied = bed.status === 'occupied';
          const selected = isSelected(bed.id);

          return (
            <button
              key={bed.id}
              type="button"
              disabled={occupied && !isAdmin}
              title={
                isAdmin
                  ? occupied
                    ? `Occupied by ${bed.resident || 'Resident'} — Click to vacate`
                    : 'Available — Click to assign walk-in resident'
                  : undefined
              }
              onClick={() =>
                isAdmin
                  ? toggleBedOccupancyAdmin(room.id, bed.id)
                  : toggleBedSelection(room, bed)
              }
              aria-label={`Bed ${bed.label} ${bed.tier} - ${
                occupied ? 'Occupied' : selected ? 'Selected' : 'Available'
              }`}
              className={`group relative flex items-center justify-between rounded-xl border p-3.5 text-left transition-all duration-200 ${
                occupied
                  ? isAdmin
                    ? 'cursor-pointer border-amber-300 bg-amber-50/70 text-slate-800 hover:scale-[1.03] hover:border-rose-400 active:scale-95'
                    : 'cursor-not-allowed border-stone-200 bg-stone-100/80 text-slate-400 opacity-75'
                  : selected
                  ? 'border-teal-600 bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-md shadow-teal-600/20 animate-pulseSoft hover:scale-[1.03] active:scale-95'
                  : 'border-[#E7E5E4] bg-white text-slate-800 shadow-sm hover:scale-105 hover:border-teal-500 hover:shadow-md active:scale-95'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                    occupied
                      ? 'bg-stone-200 text-slate-400'
                      : selected
                      ? 'bg-white/20 text-white'
                      : 'bg-teal-50 text-teal-700 group-hover:bg-teal-100'
                  }`}
                >
                  {occupied ? (
                    <Lock className="h-4 w-4" />
                  ) : selected ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <BedSingle className="h-5 w-5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-sm font-bold">
                      Bed {bed.label}
                    </span>
                    {bed.windowSide && (
                      <Sun
                        title="Window-side bunk"
                        className={`h-3.5 w-3.5 ${
                          selected ? 'text-amber-200' : 'text-amber-500'
                        }`}
                      />
                    )}
                  </div>
                  <p
                    className={`text-[11px] ${
                      selected
                        ? 'text-teal-50'
                        : occupied
                        ? 'text-slate-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {occupied ? `Occupied · ${bed.resident}` : bed.tier}
                  </p>
                </div>
              </div>

              <div className="text-right">
                {occupied ? (
                  <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    Booked
                  </span>
                ) : selected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white">
                    <Sparkles className="h-2.5 w-2.5" />
                    Picked
                  </span>
                ) : (
                  <span className="text-xs font-bold text-teal-700">
                    {formatPrice(room.pricePerNight)}
                    <span className="block text-[10px] font-normal text-slate-400">
                      /night
                    </span>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
