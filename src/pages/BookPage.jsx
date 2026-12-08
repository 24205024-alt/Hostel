import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  Check,
  CheckCircle2,
  FileCheck2,
  Lock,
  PartyPopper,
  ScanLine,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  User,
  Utensils,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';
import Modal from '../components/Modal';

const STEPS = [
  { id: 1, title: 'Guest Details', subtitle: 'Profile & stay dates' },
  { id: 2, title: 'Emergency & KYC', subtitle: 'AI ID scan & safety' },
  { id: 3, title: 'Review & Confirm', subtitle: 'Lock your bed pass' },
];

export default function BookPage() {
  const {
    rooms,
    selectedBeds,
    searchCriteria,
    nightsCount,
    formatPrice,
    confirmBooking,
  } = useHostel();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [mealAddon, setMealAddon] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isScanningId, setIsScanningId] = useState(false);
  const [aiHighlight, setAiHighlight] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedRecord, setConfirmedRecord] = useState(null);

  const [form, setForm] = useState({
    fullName: 'Nafees Ahmed',
    email: 'nafees@havenstay.in',
    phone: '+91 98450 91234',
    gender: 'Male',
    occupation: 'Software Engineer',
    emergencyName: 'Tariq Ahmed',
    emergencyRelation: 'Brother',
    emergencyPhone: '+91 98450 11223',
    idType: 'Aadhaar Card',
    idNumber: '4829-9102-3314',
    idFileName: '',
    specialNotes: 'Prefer quiet study desk hours after 10 PM.',
  });

  const activeBeds =
    selectedBeds.length > 0
      ? selectedBeds
      : [
          {
            roomId: rooms[0].id,
            roomCode: rooms[0].code,
            roomName: rooms[0].name,
            roomType: rooms[0].type,
            bedId: rooms[0].beds[0].id,
            bedLabel: rooms[0].beds[0].label,
            tier: rooms[0].beds[0].tier,
            pricePerNight: rooms[0].pricePerNight,
          },
        ];

  const nightlySum = activeBeds.reduce((acc, b) => acc + b.pricePerNight, 0);
  const stayCharge = nightlySum * nightsCount;
  const mealCharge = mealAddon ? 149 * nightsCount * activeBeds.length : 0;
  const securityDeposit = 1500;
  const taxes = Math.round((stayCharge + mealCharge) * 0.05);
  const grandTotal = stayCharge + mealCharge + taxes + securityDeposit;

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError('');
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    handleFieldChange('idFileName', file.name);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // TODO: Connect LLM API endpoint here (POST /api/ai/ocr-kyc-autofill)
  const handleAiAutoFill = () => {
    if (isScanningId) return;
    setIsScanningId(true);
    setTimeout(() => {
      setForm((prev) => ({
        ...prev,
        fullName: 'Priya Mehta',
        email: 'priya.mehta@havenstay.in',
        phone: '+91 98204 51190',
        occupation: 'Product Researcher',
        emergencyName: 'Sanjay Mehta',
        emergencyRelation: 'Father',
        emergencyPhone: '+91 98204 10044',
        idType: 'Aadhaar Card',
        idNumber: '7821-4098-1123',
        idFileName: prev.idFileName || 'Aadhaar_Priya_Mehta_KYC.pdf',
      }));
      setIsScanningId(false);
      setAiHighlight(true);
      setTimeout(() => setAiHighlight(false), 2200);
    }, 650);
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setFormError('Please fill in your full name, email, and phone number.');
      setStep(1);
      return;
    }
    if (!form.emergencyName.trim() || !form.emergencyPhone.trim()) {
      setFormError('Please provide an emergency contact name and phone.');
      setStep(2);
      return;
    }

    const record = confirmBooking(form);
    setConfirmedRecord(record);
  };

  const aiFieldClass = aiHighlight
    ? 'input-field ring-2 ring-indigo-500/40 border-indigo-500 bg-indigo-50/30'
    : 'input-field';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="ai-badge">
            <CalendarCheck className="h-3.5 w-3.5" />
            Smart Booking & AI Document Check-In
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Complete Your Booking
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload your ID or run AI Auto-Fill so your biometric keycard is
            ready before arrival.
          </p>
        </div>

        <Link
          to="/rooms"
          className="text-xs font-semibold text-teal-700 hover:underline"
        >
          ← Change selected bed{selectedBeds.length > 1 ? 's' : ''}
        </Link>
      </div>

      {/* Interactive Stepper */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STEPS.map((s) => {
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 ${
                active
                  ? 'border-teal-600 bg-white shadow-md shadow-teal-900/5 ring-2 ring-teal-500/20'
                  : completed
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-[#E7E5E4] bg-white hover:border-stone-300'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold transition-colors ${
                  active
                    ? 'bg-gradient-to-br from-teal-600 to-emerald-500 text-white'
                    : completed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-100 text-slate-500'
                }`}
              >
                {completed ? <Check className="h-4 w-4" /> : s.id}
              </div>
              <div>
                <p className="font-display text-sm font-bold text-slate-900">
                  {s.title}
                </p>
                <p className="text-xs text-slate-500">{s.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Split Layout */}
      <form
        onSubmit={handleConfirm}
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left Side */}
        <div className="space-y-6 lg:col-span-7">
          {formError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 animate-fadeIn">
              {formError}
            </div>
          )}

          {/* AI Quick Auto-Fill Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-white to-teal-50/70 px-5 py-3.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white">
                <ScanLine className="h-4 w-4" />
              </div>
              <div>
                <p className="font-display text-xs font-bold text-slate-900">
                  Instant AI KYC Extraction
                </p>
                <p className="text-[11px] text-slate-500">
                  Simulate extracting verified name, ID number & emergency
                  contact from an uploaded ID
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAiAutoFill}
              disabled={isScanningId}
              className="btn-ai px-4 py-2 text-xs"
            >
              <Sparkles
                className={`h-3.5 w-3.5 ${isScanningId ? 'animate-spin' : ''}`}
              />
              <span>
                {isScanningId
                  ? 'Scanning ID...'
                  : '✨ Auto-Fill Details from ID with AI'}
              </span>
            </button>
          </div>

          {/* Step 1: Guest Details */}
          <section
            className={`card-elevated p-6 ${
              step === 1 ? 'ring-2 ring-teal-500/20' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    1. Guest Profile Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    Used to generate your digital room pass & Wi-Fi credentials
                  </p>
                </div>
              </div>
              {aiHighlight && (
                <span className="ai-badge animate-popIn">
                  <Sparkles className="h-3 w-3" />
                  AI Populated
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  className={aiFieldClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  className={aiFieldClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  className={aiFieldClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Occupation / Purpose of Stay
                </label>
                <input
                  type="text"
                  value={form.occupation}
                  onChange={(e) =>
                    handleFieldChange('occupation', e.target.value)
                  }
                  className={aiFieldClass}
                />
              </div>
            </div>

            {step === 1 && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="btn-primary px-5 py-2.5 text-xs"
                >
                  <span>Continue to Emergency & KYC</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>

          {/* Step 2: Emergency Contact & Drag-and-Drop ID Proof */}
          <section
            className={`card-elevated p-6 ${
              step === 2 ? 'ring-2 ring-teal-500/20' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    2. Emergency Contact & Digital KYC
                  </h2>
                  <p className="text-xs text-slate-500">
                    Required for 24/7 resident safety & instant gate check-in
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Emergency Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.emergencyName}
                  onChange={(e) =>
                    handleFieldChange('emergencyName', e.target.value)
                  }
                  className={aiFieldClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Relationship
                </label>
                <input
                  type="text"
                  value={form.emergencyRelation}
                  onChange={(e) =>
                    handleFieldChange('emergencyRelation', e.target.value)
                  }
                  className={aiFieldClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={form.emergencyPhone}
                  onChange={(e) =>
                    handleFieldChange('emergencyPhone', e.target.value)
                  }
                  className={aiFieldClass}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Government ID Type
                </label>
                <select
                  value={form.idType}
                  onChange={(e) => handleFieldChange('idType', e.target.value)}
                  className={aiFieldClass}
                >
                  <option>Aadhaar Card</option>
                  <option>Passport</option>
                  <option>Driving License</option>
                  <option>Voter ID</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  ID Document Number
                </label>
                <input
                  type="text"
                  value={form.idNumber}
                  onChange={(e) => handleFieldChange('idNumber', e.target.value)}
                  className={`${aiFieldClass} font-mono`}
                />
              </div>
            </div>

            {/* Drag and Drop ID Proof Upload Zone */}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Upload ID Proof (Front & Back PDF / Image)
                </label>
                <button
                  type="button"
                  onClick={handleAiAutoFill}
                  className="text-[11px] font-bold text-indigo-700 hover:underline"
                >
                  ✨ Auto-Fill from ID with AI
                </button>
              </div>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-200 ${
                  isDragging
                    ? 'border-teal-600 bg-teal-50/70 scale-[1.01]'
                    : form.idFileName
                    ? 'border-emerald-400 bg-emerald-50/50'
                    : 'border-stone-300 bg-stone-50/70 hover:border-teal-500 hover:bg-teal-50/30'
                }`}
              >
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="sr-only"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />

                {form.idFileName ? (
                  <div className="flex flex-col items-center gap-1.5 animate-fadeIn">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <FileCheck2 className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-bold text-emerald-800">
                      {form.idFileName}
                    </p>
                    <p className="text-xs text-emerald-600">
                      AI OCR verified · Click to replace document
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-teal-600 shadow-sm transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-110">
                      <UploadCloud className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-800">
                      Drag & drop your ID document here, or{' '}
                      <span className="text-teal-700 underline">browse</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Supports PNG, JPG, or PDF up to 10 MB
                    </p>
                  </>
                )}
              </label>
            </div>

            {step === 2 && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="btn-primary px-5 py-2.5 text-xs"
                >
                  <span>Continue to Final Review</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>

          {/* Step 3: Preferences & Meal Plan Addon */}
          <section
            className={`card-elevated p-6 ${
              step === 3 ? 'ring-2 ring-teal-500/20' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 border-b border-[#E7E5E4] pb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Utensils className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  3. Meal Plan & Arrival Preferences
                </h2>
                <p className="text-xs text-slate-500">
                  Customize your co-living package before confirming
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#E7E5E4] bg-stone-50/70 p-4 transition hover:border-teal-500">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={mealAddon}
                    onChange={(e) => setMealAddon(e.target.checked)}
                    className="h-4 w-4 rounded accent-teal-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Chef Breakfast & Homestyle Dinner Plan
                    </p>
                    <p className="text-xs text-slate-500">
                      Freshly cooked nutritious meals daily (+
                      {formatPrice(149)}/night per guest)
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                  Popular
                </span>
              </label>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Arrival Time / Special Requests
                </label>
                <textarea
                  rows={2}
                  value={form.specialNotes}
                  onChange={(e) =>
                    handleFieldChange('specialNotes', e.target.value)
                  }
                  className="input-field"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Side: Sticky Glassmorphic Cost Breakdown */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 glass-card rounded-3xl border border-[#E7E5E4] bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600">
                  Reservation Summary
                </span>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  Stay & Cost Breakdown
                </h3>
              </div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                {nightsCount} Night{nightsCount > 1 ? 's' : ''}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {activeBeds.map((b) => (
                <div
                  key={b.bedId}
                  className="flex items-center justify-between rounded-2xl border border-[#E7E5E4] bg-stone-50/80 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                      <BedDouble className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {b.roomName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        Room {b.roomCode} · Bed {b.bedLabel} ({b.tier})
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    {formatPrice(b.pricePerNight)}/nt
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-[#E7E5E4] bg-white p-3 text-xs">
              <div>
                <span className="text-[10px] font-semibold uppercase text-slate-400">
                  Check-In
                </span>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {searchCriteria.checkIn} · 1:00 PM
                </p>
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase text-slate-400">
                  Check-Out
                </span>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {searchCriteria.checkOut} · 11:00 AM
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-[#E7E5E4] pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  Bed tariff ({activeBeds.length} × {nightsCount} nights)
                </span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(stayCharge)}
                </span>
              </div>

              {mealAddon && (
                <div className="flex justify-between text-slate-600">
                  <span>Breakfast & Dinner plan</span>
                  <span className="font-semibold text-slate-900">
                    {formatPrice(mealCharge)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>Amenities & GST (5%)</span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(taxes)}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Refundable security deposit</span>
                <span className="font-semibold text-emerald-700">
                  {formatPrice(securityDeposit)}
                </span>
              </div>

              <div className="flex items-baseline justify-between border-t border-[#E7E5E4] pt-3">
                <span className="font-display text-base font-bold text-slate-900">
                  Total Payable Now
                </span>
                <span className="font-display text-2xl font-extrabold text-teal-700">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary mt-6 w-full py-3.5 text-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span>Confirm Reservation</span>
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <Lock className="h-3.5 w-3.5 text-teal-600" />
              Free cancellation up to 48 hrs before check-in
            </p>
          </div>
        </aside>
      </form>

      {/* Success Celebration Modal */}
      <Modal
        isOpen={Boolean(confirmedRecord)}
        onClose={() => setConfirmedRecord(null)}
        maxWidth="max-w-md"
      >
        {confirmedRecord && (
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/30 animate-popIn">
              <PartyPopper className="h-8 w-8" />
            </div>

            <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Reservation Confirmed
            </span>

            <h3 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
              Welcome to HavenStay, {confirmedRecord.guest.fullName.split(' ')[0]}!
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Your bed{confirmedRecord.beds.length > 1 ? 's are' : ' is'} locked
              and your digital pass is ready.
            </p>

            <div className="mt-5 rounded-2xl border border-[#E7E5E4] bg-stone-50 p-4 text-left">
              <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-2.5">
                <span className="text-xs text-slate-500">Booking Reference</span>
                <span className="rounded-lg bg-teal-600 px-2.5 py-1 font-mono text-xs font-bold text-white">
                  {confirmedRecord.referenceId}
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Assigned Beds</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedRecord.beds
                      .map((b) => `${b.roomCode}-${b.bedLabel}`)
                      .join(', ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Stay Window</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedRecord.checkIn} → {confirmedRecord.checkOut}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setConfirmedRecord(null);
                  navigate('/my-stay');
                }}
                className="btn-primary flex-1 py-2.5 text-xs"
              >
                Open Resident Pass
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedRecord(null);
                  navigate('/admin');
                }}
                className="btn-secondary flex-1 py-2.5 text-xs"
              >
                View in Warden Admin
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
