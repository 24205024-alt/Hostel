import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BedDouble, Calendar, Trash2 } from 'lucide-react';
import { useHostel } from '../context/HostelContext';

export default function BookingSummary() {
  const {
    selectedBeds,
    clearSelectedBeds,
    nightsCount,
    searchCriteria,
    formatPrice,
  } = useHostel();
  const navigate = useNavigate();

  if (selectedBeds.length === 0) return null;

  const nightlySubtotal = selectedBeds.reduce(
    (sum, item) => sum + item.pricePerNight,
    0
  );
  const staySubtotal = nightlySubtotal * nightsCount;
  const serviceFee = Math.round(staySubtotal * 0.05);
  const grandTotal = staySubtotal + serviceFee;

  return (
    <div className="fixed inset-x-0 bottom-4 z-30 mx-auto max-w-4xl px-4 pr-20 sm:pr-48 xl:pr-4 animate-slideUp">
      <div className="glass-card flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-teal-500/25 bg-white/90 p-4 shadow-2xl shadow-slate-900/15 backdrop-blur-md sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-md shadow-teal-600/20">
            <BedDouble className="h-5 w-5" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm font-bold text-slate-900">
                {selectedBeds.length} Bed{selectedBeds.length > 1 ? 's' : ''}{' '}
                Selected
              </span>
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                {selectedBeds.map((b) => `${b.roomCode}-${b.bedLabel}`).join(', ')}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-teal-600" />
              <span>
                {searchCriteria.checkIn} → {searchCriteria.checkOut} (
                {nightsCount} night{nightsCount > 1 ? 's' : ''})
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#E7E5E4] pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-medium text-slate-500">
              Total (incl. 5% amenities fee)
            </p>
            <p className="font-display text-xl font-extrabold text-slate-900">
              {formatPrice(grandTotal)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearSelectedBeds}
              title="Clear selected beds"
              className="btn-secondary p-2.5 text-slate-500 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              <span>Proceed to Check-In</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
