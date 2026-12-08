import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coffee,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  Shirt,
  Sparkles,
  Star,
  Users,
  Utensils,
  Wand2,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  AI_SMART_PRESETS,
  AMENITIES,
  HOUSE_RULES,
  PROPERTY_INFO,
  TESTIMONIALS,
  TODAY_MESS_MENU,
} from '../data/mockData';
import { useHostel } from '../context/HostelContext';
import { parseNaturalLanguageRoomQuery } from '../utils/aiHelpers';

const ICON_MAP = {
  Wifi,
  ShieldCheck,
  Coffee,
  Shirt,
  Utensils,
  Zap,
};

export default function HomePage() {
  const { rooms, formatPrice, searchCriteria, setSearchCriteria } = useHostel();
  const navigate = useNavigate();

  const [aiInput, setAiInput] = useState(searchCriteria.aiQuery || '');
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [openRuleId, setOpenRuleId] = useState(HOUSE_RULES[0].id);

  const featuredRooms = rooms.filter((r) => r.featured).slice(0, 3);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    navigate('/rooms?checking=1');
  };

  // TODO: Connect LLM API endpoint here (POST /api/ai/room-search)
  const runAiSmartSearch = (queryText) => {
    const queryToParse = (queryText ?? aiInput).trim();
    const parsed = parseNaturalLanguageRoomQuery(queryToParse);
    setSearchCriteria((prev) => ({
      ...prev,
      roomType: parsed.roomType,
      acFilter: parsed.acFilter,
      maxPriceInr: parsed.maxPriceInr,
      aiVibe: parsed.vibe,
      aiQuery: queryToParse,
    }));
    navigate('/rooms?checking=1&ai=1');
  };

  const nextTestimonial = () =>
    setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
  const prevTestimonial = () =>
    setActiveTestimonial((prev) =>
      prev === 0 ? TESTIMONIALS.length - 1 : prev - 1
    );

  return (
    <div className="animate-fadeIn">
      {/* 1. Full-Bleed Hero Banner */}
      <section className="relative overflow-hidden">
        <div className="relative min-h-[590px] sm:min-h-[640px] w-full overflow-hidden bg-slate-900">
          <img
            src={PROPERTY_INFO.heroImage}
            alt="HavenStay boutique hostel common lounge"
            className="absolute inset-0 h-full w-full object-cover opacity-80 animate-heroZoom"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-900/50 to-[#FAFAF9]" />

          <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-center px-4 pb-36 pt-14 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                <span>AI-Powered Co-Living · {PROPERTY_INFO.city}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-amber-200">
                  <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                  {PROPERTY_INFO.rating} ({PROPERTY_INFO.reviewsCount})
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Co-living crafted for{' '}
                <span className="bg-gradient-to-r from-indigo-300 via-teal-200 to-emerald-200 bg-clip-text text-transparent">
                  curious minds.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-200 sm:text-lg">
                Describe your ideal bunk in plain English, match with your study
                or social vibe, and check in with AI-assisted ID scan.
              </p>

              {/* AI Smart Finder Natural-Language Bar */}
              <div className="mt-6 rounded-2xl border border-white/25 bg-slate-950/55 p-3 backdrop-blur-md">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAiSmartSearch(aiInput);
                  }}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-white/95 px-3.5 py-2.5 shadow-inner">
                    <Wand2 className="h-4 w-4 shrink-0 text-indigo-600" />
                    <input
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder='Try: "Quiet AC bunk near study room under ₹8,000/month"'
                      aria-label="AI natural language room finder"
                      className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-ai shrink-0 px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>AI Smart Match</span>
                  </button>
                </form>

                {/* Clickable Preset Pills */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-stone-300 mr-1">
                    Try preset:
                  </span>
                  {AI_SMART_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAiInput(preset);
                        runAiSmartSearch(preset);
                      }}
                      className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-stone-100 transition hover:bg-white/25 active:scale-95"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-medium text-stone-200">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/50 px-3 py-1.5 backdrop-blur-sm">
                  <MapPin className="h-3.5 w-3.5 text-teal-300" />
                  100 Ft Rd, Indiranagar
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/50 px-3 py-1.5 backdrop-blur-sm">
                  <BedDouble className="h-3.5 w-3.5 text-teal-300" />
                  Dorms & Private Studios
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Glassmorphic Quick Availability Search Bar */}
        <div className="relative z-20 mx-auto -mt-20 max-w-6xl px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleQuickSearch}
            className="glass-card rounded-3xl border border-white/80 bg-white/85 p-4 shadow-2xl shadow-slate-900/10 backdrop-blur-md sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <label className="flex flex-col rounded-2xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 transition focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/25">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <Calendar className="h-3 w-3 text-teal-600" />
                  Check-In
                </span>
                <input
                  type="date"
                  value={searchCriteria.checkIn}
                  onChange={(e) =>
                    setSearchCriteria((prev) => ({
                      ...prev,
                      checkIn: e.target.value,
                    }))
                  }
                  className="mt-1 bg-transparent text-sm font-semibold text-slate-900 outline-none"
                />
              </label>

              <label className="flex flex-col rounded-2xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 transition focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/25">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <Calendar className="h-3 w-3 text-teal-600" />
                  Check-Out
                </span>
                <input
                  type="date"
                  value={searchCriteria.checkOut}
                  onChange={(e) =>
                    setSearchCriteria((prev) => ({
                      ...prev,
                      checkOut: e.target.value,
                    }))
                  }
                  className="mt-1 bg-transparent text-sm font-semibold text-slate-900 outline-none"
                />
              </label>

              <label className="flex flex-col rounded-2xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 transition focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/25">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <BedDouble className="h-3 w-3 text-teal-600" />
                  Room Type
                </span>
                <select
                  value={searchCriteria.roomType}
                  onChange={(e) =>
                    setSearchCriteria((prev) => ({
                      ...prev,
                      roomType: e.target.value,
                    }))
                  }
                  className="mt-1 bg-transparent text-sm font-semibold text-slate-900 outline-none"
                >
                  <option value="All">All Rooms & Dorms</option>
                  <option value="4-Bed Dorm">4-Bed Dorm</option>
                  <option value="6-Bed Dorm">6-Bed Dorm</option>
                  <option value="Female-Only Dorm">Female-Only Dorm</option>
                  <option value="Private Room">Private Room</option>
                </select>
              </label>

              <label className="flex flex-col rounded-2xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 transition focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/25">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <Users className="h-3 w-3 text-teal-600" />
                  Guests
                </span>
                <select
                  value={searchCriteria.guests}
                  onChange={(e) =>
                    setSearchCriteria((prev) => ({
                      ...prev,
                      guests: Number(e.target.value),
                    }))
                  }
                  className="mt-1 bg-transparent text-sm font-semibold text-slate-900 outline-none"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} Guest{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                className="btn-primary h-full min-h-[56px] rounded-2xl px-5 text-sm"
              >
                <Search className="h-4 w-4" />
                <span>Check Availability</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. Animated Amenities + Today's Mess / Cafe Menu */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
              All-Inclusive Living
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Amenities & Today’s Mess Kitchen
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-500">
            Hospitality-grade Wi-Fi, biometric security, laundry, power backup,
            and freshly cooked daily meals.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 6 Bento Amenities */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {AMENITIES.map((item) => {
              const Icon = ICON_MAP[item.icon] || Sparkles;
              return (
                <div
                  key={item.id}
                  className="group card-elevated flex items-start gap-4 p-5"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-110 group-hover:-rotate-6`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Today's Mess / Cafe Menu Card */}
          <div className="card-elevated flex flex-col justify-between p-6 lg:col-span-5 bg-gradient-to-br from-white via-white to-amber-50/40">
            <div>
              <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <Utensils className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      Live Kitchen Board
                    </span>
                    <h3 className="font-display text-base font-extrabold text-slate-900">
                      {TODAY_MESS_MENU.dateLabel}
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Serving
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {TODAY_MESS_MENU.highlights.map((m) => (
                  <div
                    key={m.meal}
                    className="rounded-2xl border border-[#E7E5E4] bg-white/90 p-3 transition hover:border-amber-300"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-display font-bold text-slate-900">
                        {m.meal}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {m.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{m.items}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#E7E5E4] pt-3.5 text-xs">
              <span className="text-slate-500">
                100% pure veg prep section available
              </span>
              <Link
                to="/my-stay"
                className="font-bold text-teal-700 hover:underline"
              >
                Rate Meals →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Rooms Showcase */}
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
              Signature Spaces
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Featured Dorms & Sanctuaries
            </h2>
          </div>
          <Link
            to="/rooms"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
          >
            <span>View all {rooms.length} rooms & AI bed matcher</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredRooms.map((room) => {
            const openBeds = room.beds.filter(
              (b) => b.status === 'available'
            ).length;
            return (
              <div
                key={room.id}
                className="group card-elevated flex flex-col overflow-hidden"
              >
                <div className="relative h-56 overflow-hidden bg-stone-200">
                  <img
                    src={room.image}
                    alt={room.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />

                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-slate-900 backdrop-blur-sm">
                    {openBeds} / {room.beds.length} beds open
                  </span>

                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-1 text-[11px] font-bold text-slate-950 shadow-sm">
                    <Star className="h-3 w-3 fill-slate-950" />
                    {room.rating.toFixed(1)}
                  </span>

                  <div className="absolute bottom-3 left-3 rounded-xl bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur-sm">
                    <span className="font-display text-base font-extrabold text-slate-900">
                      {formatPrice(room.pricePerNight)}
                    </span>
                    <span className="text-[11px] text-slate-500"> / night</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
                      <span>{room.type}</span>
                      <span>•</span>
                      <span>
                        {room.ac ? 'Air Conditioned' : 'Cross-Ventilated'}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                      {room.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      {room.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E7E5E4] pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      {room.genderPolicy}
                    </span>
                    <Link
                      to={`/rooms?room=${room.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 transition group-hover:translate-x-1"
                    >
                      <span>Explore Room</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Guest Stories Carousel & House Rules Accordion */}
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
                  Community Voices
                </span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                  Resident Stories
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevTestimonial}
                  aria-label="Previous guest story"
                  className="btn-secondary h-9 w-9 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextTestimonial}
                  aria-label="Next guest story"
                  className="btn-secondary h-9 w-9 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-3xl border border-[#E7E5E4] bg-white shadow-sm">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(-${activeTestimonial * 100}%)`,
                }}
              >
                {TESTIMONIALS.map((t) => (
                  <div key={t.id} className="w-full shrink-0 p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                      <Quote className="h-8 w-8 text-teal-500/30" />
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {t.rating}
                      </span>
                    </div>

                    <p className="mt-4 text-base leading-relaxed text-slate-700">
                      “{t.quote}”
                    </p>

                    <div className="mt-6 flex items-center gap-3 border-t border-[#E7E5E4] pt-5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-emerald-500 font-display text-sm font-bold text-white">
                        {t.avatar}
                      </div>
                      <div>
                        <p className="font-display text-sm font-bold text-slate-900">
                          {t.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {t.role} · {t.room}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 border-t border-[#E7E5E4] bg-stone-50/60 py-3">
                {TESTIMONIALS.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTestimonial(idx)}
                    aria-label={`View testimonial ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      activeTestimonial === idx
                        ? 'w-7 bg-teal-600'
                        : 'w-2 bg-stone-300 hover:bg-stone-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
                Good to Know
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                House Rules & Policies
              </h2>
            </div>

            <div className="mt-6 space-y-3">
              {HOUSE_RULES.map((rule) => {
                const isOpen = openRuleId === rule.id;
                return (
                  <div
                    key={rule.id}
                    className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                      isOpen
                        ? 'border-teal-600/40 shadow-md shadow-teal-900/5'
                        : 'border-[#E7E5E4] hover:border-stone-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenRuleId((prev) =>
                          prev === rule.id ? null : rule.id
                        )
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <div>
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {rule.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {rule.summary}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-teal-600' : ''
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        isOpen
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-[#E7E5E4] bg-stone-50/70 px-5 py-3.5 text-xs leading-relaxed text-slate-600">
                          {rule.details}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
