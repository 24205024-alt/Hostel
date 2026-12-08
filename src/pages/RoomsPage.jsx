import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AirVent,
  Calendar,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  Wind,
  X,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';
import RoomCard from '../components/RoomCard';
import BookingSummary from '../components/BookingSummary';
import {
  parseNaturalLanguageRoomQuery,
  scoreRoomsForVibe,
} from '../utils/aiHelpers';

const ROOM_TYPES = [
  'All',
  '4-Bed Dorm',
  '6-Bed Dorm',
  'Female-Only Dorm',
  'Private Room',
];

const AC_FILTERS = ['All', 'AC', 'Non-AC'];
const AI_VIBES = ['All', 'Quiet Study', 'Night Owl', 'Social', 'Budget-First'];

export default function RoomsPage() {
  const [searchParams] = useSearchParams();
  const {
    rooms,
    searchCriteria,
    setSearchCriteria,
    nightsCount,
    formatPrice,
    selectedBeds,
  } = useHostel();

  const [roomType, setRoomType] = useState(searchCriteria.roomType || 'All');
  const [acFilter, setAcFilter] = useState(searchCriteria.acFilter || 'All');
  const [maxPriceInr, setMaxPriceInr] = useState(
    searchCriteria.maxPriceInr || 2000
  );
  const [aiVibe, setAiVibe] = useState(searchCriteria.aiVibe || 'All');
  const [aiQueryText, setAiQueryText] = useState(searchCriteria.aiQuery || '');
  const [expandedRoomId, setExpandedRoomId] = useState(
    searchParams.get('room') || rooms[0]?.id || null
  );
  const [isChecking, setIsChecking] = useState(
    searchParams.get('checking') === '1'
  );

  useEffect(() => {
    if (!isChecking) return;
    const timer = setTimeout(() => setIsChecking(false), 600);
    return () => clearTimeout(timer);
  }, [isChecking]);

  const simulateAvailabilityCheck = () => {
    setIsChecking(true);
  };

  // TODO: Connect LLM API endpoint here (POST /api/ai/room-matcher)
  const applyAiNaturalSearch = (e) => {
    e.preventDefault();
    const parsed = parseNaturalLanguageRoomQuery(aiQueryText);
    setRoomType(parsed.roomType);
    setAcFilter(parsed.acFilter);
    setMaxPriceInr(parsed.maxPriceInr);
    if (parsed.vibe !== 'All') setAiVibe(parsed.vibe);
    setSearchCriteria((prev) => ({
      ...prev,
      aiQuery: aiQueryText,
      aiVibe: parsed.vibe !== 'All' ? parsed.vibe : prev.aiVibe,
    }));
    simulateAvailabilityCheck();
  };

  const aiScores = useMemo(
    () => scoreRoomsForVibe(rooms, aiVibe),
    [rooms, aiVibe]
  );

  const filteredRooms = useMemo(() => {
    const list = rooms.filter((room) => {
      if (roomType !== 'All' && room.type !== roomType) return false;
      if (acFilter === 'AC' && !room.ac) return false;
      if (acFilter === 'Non-AC' && room.ac) return false;
      if (room.pricePerNight > maxPriceInr) return false;
      return true;
    });

    if (aiVibe !== 'All') {
      return [...list].sort((a, b) => {
        const sa = aiScores.get(a.id)?.score || 0;
        const sb = aiScores.get(b.id)?.score || 0;
        return sb - sa;
      });
    }
    return list;
  }, [rooms, roomType, acFilter, maxPriceInr, aiVibe, aiScores]);

  return (
    <div
      className={`mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fadeIn ${
        selectedBeds.length > 0 ? 'pb-32' : ''
      }`}
    >
      {/* Page Header & Stay Dates Strip */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <span className="ai-badge">
            <Sparkles className="h-3.5 w-3.5" />
            AI Roommate & Bed Matcher
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Rooms, Dorms & Interactive Bed Map
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Select your lifestyle vibe for AI recommendations, then expand any
            room to pick your exact bunk.
          </p>
        </div>

        {/* Inline Dates Bar */}
        <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E7E5E4] bg-white p-2.5 shadow-sm">
          <div className="flex items-center gap-2 rounded-xl bg-stone-50 px-3 py-1.5">
            <Calendar className="h-4 w-4 text-teal-600" />
            <input
              type="date"
              aria-label="Check-in date"
              value={searchCriteria.checkIn}
              onChange={(e) => {
                setSearchCriteria((prev) => ({
                  ...prev,
                  checkIn: e.target.value,
                }));
                simulateAvailabilityCheck();
              }}
              className="bg-transparent text-xs font-semibold text-slate-800 outline-none"
            />
            <span className="text-slate-400">→</span>
            <input
              type="date"
              aria-label="Check-out date"
              value={searchCriteria.checkOut}
              onChange={(e) => {
                setSearchCriteria((prev) => ({
                  ...prev,
                  checkOut: e.target.value,
                }));
                simulateAvailabilityCheck();
              }}
              className="bg-transparent text-xs font-semibold text-slate-800 outline-none"
            />
          </div>

          <span className="rounded-xl bg-teal-50 px-3 py-2 text-xs font-bold text-teal-700">
            {nightsCount} night{nightsCount > 1 ? 's' : ''}
          </span>

          <button
            type="button"
            onClick={simulateAvailabilityCheck}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isChecking ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* AI Vibe Matcher + Natural Language Bar */}
      <div className="mt-8 rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/75 via-white to-teal-50/70 p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-900 mr-1">
              <Wand2 className="h-4 w-4 text-indigo-600" />
              AI Vibe Match:
            </span>
            {AI_VIBES.map((vibe) => {
              const active = aiVibe === vibe;
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => setAiVibe(vibe)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 via-teal-500 to-emerald-500 text-white shadow-md shadow-indigo-600/20'
                      : 'border border-indigo-200/70 bg-white text-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {vibe === 'All' ? 'Any Vibe' : vibe}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={applyAiNaturalSearch}
            className="flex flex-1 max-w-md items-center gap-2"
          >
            <input
              type="text"
              value={aiQueryText}
              onChange={(e) => setAiQueryText(e.target.value)}
              placeholder='Ask AI: "Quiet AC bunk under ₹800"'
              className="input-field py-2 text-xs"
            />
            {aiQueryText && (
              <button
                type="button"
                onClick={() => {
                  setAiQueryText('');
                  setRoomType('All');
                  setAcFilter('All');
                  setMaxPriceInr(2000);
                  setAiVibe('All');
                }}
                aria-label="Clear AI search"
                className="rounded-xl p-2 text-slate-400 hover:bg-stone-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button type="submit" className="btn-ai shrink-0 px-4 py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Match</span>
            </button>
          </form>
        </div>
      </div>

      {/* Standard Filter Pills Bar */}
      <div className="mt-4 rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {ROOM_TYPES.map((type) => {
              const active = roomType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setRoomType(type)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    active
                      ? 'bg-gradient-to-r from-teal-600 to-emerald-500 text-white shadow-md shadow-teal-600/20'
                      : 'bg-stone-100 text-slate-600 hover:bg-stone-200/80 hover:text-slate-900'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-[#E7E5E4] bg-stone-50 p-1">
              {AC_FILTERS.map((opt) => {
                const active = acFilter === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAcFilter(opt)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 ${
                      active
                        ? 'bg-white text-teal-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {opt === 'AC' && <AirVent className="h-3 w-3" />}
                    {opt === 'Non-AC' && <Wind className="h-3 w-3" />}
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#E7E5E4] bg-stone-50 px-3.5 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-teal-600" />
              <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                <span>Max: {formatPrice(maxPriceInr)}/nt</span>
                <input
                  type="range"
                  min={450}
                  max={2000}
                  step={50}
                  value={maxPriceInr}
                  onChange={(e) => setMaxPriceInr(Number(e.target.value))}
                  className="h-1.5 w-24 cursor-pointer accent-teal-600"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-900">{filteredRooms.length}</strong>{' '}
          matching room{filteredRooms.length !== 1 ? 's' : ''}
          {aiVibe !== 'All' && (
            <span className="ml-2 font-semibold text-indigo-700">
              · Sorted by {aiVibe} AI Match
            </span>
          )}
        </span>
        <span>Click “Select Your Bed” on any card to open its interactive bunk map</span>
      </div>

      {/* Room List or Shimmer Skeleton Loader */}
      <div className="mt-5 space-y-6">
        {isChecking ? (
          [1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E7E5E4] bg-white md:grid-cols-12"
            >
              <div className="h-56 skeleton-shimmer md:col-span-4" />
              <div className="space-y-4 p-6 md:col-span-8">
                <div className="h-4 w-32 rounded-lg skeleton-shimmer" />
                <div className="h-6 w-64 rounded-lg skeleton-shimmer" />
                <div className="h-14 w-full rounded-xl skeleton-shimmer" />
                <div className="flex justify-between pt-2">
                  <div className="h-5 w-40 rounded-lg skeleton-shimmer" />
                  <div className="h-9 w-32 rounded-xl skeleton-shimmer" />
                </div>
              </div>
            </div>
          ))
        ) : filteredRooms.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-slate-900">
              No rooms match those filters
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try raising the max price slider or resetting your AI vibe filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setRoomType('All');
                setAcFilter('All');
                setMaxPriceInr(2000);
                setAiVibe('All');
                setAiQueryText('');
              }}
              className="btn-primary mt-5 px-5 py-2.5 text-xs"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              aiMatch={aiScores.get(room.id)}
              isExpanded={expandedRoomId === room.id}
              onToggleExpand={() =>
                setExpandedRoomId((prev) => (prev === room.id ? null : room.id))
              }
            />
          ))
        )}
      </div>

      <BookingSummary />
    </div>
  );
}
