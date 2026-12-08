import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  KeyRound,
  Plus,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  Wifi,
  Wrench,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';
import Modal from '../components/Modal';
import { analyzeMaintenanceIssue } from '../utils/aiHelpers';

const STATUS_PROGRESS = {
  Open: 25,
  'In Progress': 65,
  Resolved: 100,
};

const MEAL_TAGS = ['Fresh & Hot', 'Great Spice', 'Portion Size', 'More Protein'];

export default function MyStayPage() {
  const {
    residentStay,
    ledger,
    payInvoice,
    tickets,
    submitTicket,
    formatPrice,
  } = useHostel();

  const [copiedWifi, setCopiedWifi] = useState(false);
  const [payingInvoice, setPayingInvoice] = useState(null);
  const [receiptInvoice, setReceiptInvoice] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const [issueText, setIssueText] = useState('');
  const [issueNotes, setIssueNotes] = useState('');
  const [ticketSuccessMsg, setTicketSuccessMsg] = useState('');

  // Mess feedback state
  const [mealRating, setMealRating] = useState(5);
  const [selectedMealTags, setSelectedMealTags] = useState(['Fresh & Hot']);
  const [mealSubmitted, setMealSubmitted] = useState(false);

  // Live AI triage preview as resident types
  // TODO: Connect LLM API endpoint here (POST /api/ai/triage-ticket)
  const aiTriage = useMemo(
    () => analyzeMaintenanceIssue(`${issueText} ${issueNotes}`),
    [issueText, issueNotes]
  );

  const handleCopyWifi = async () => {
    try {
      await navigator.clipboard.writeText(residentStay.wifiPass);
    } catch {
      // Clipboard API fallback when running without HTTPS permissions
    }
    setCopiedWifi(true);
    setTimeout(() => setCopiedWifi(false), 2200);
  };

  const handleConfirmPay = () => {
    if (!payingInvoice) return;
    payInvoice(payingInvoice.id, 'UPI · Instant Pay');
    setPaymentSuccess(true);
    setTimeout(() => {
      setPaymentSuccess(false);
      setPayingInvoice(null);
    }, 1100);
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    const triage = aiTriage || {
      category: 'General Maintenance',
      priority: 'Medium',
      estimatedFix: '~3 hrs',
      assignee: 'Facility Team',
    };

    const created = submitTicket({
      title: issueText.trim(),
      category: triage.category,
      priority: triage.priority,
      estimatedFix: triage.estimatedFix,
      notes:
        issueNotes.trim() ||
        `AI assigned to ${triage.assignee} (ETA ${triage.estimatedFix}).`,
    });

    setIssueText('');
    setIssueNotes('');
    setTicketSuccessMsg(
      `Ticket ${created.id} triaged as ${triage.category} (${triage.priority}) & dispatched.`
    );
    setTimeout(() => setTicketSuccessMsg(''), 4000);
  };

  const toggleMealTag = (tag) => {
    setSelectedMealTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    setMealSubmitted(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 ring-1 ring-teal-600/15">
            <KeyRound className="h-3.5 w-3.5" />
            Resident Portal · Smart Support & Community
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome back, {residentStay.residentName.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Digital gate pass, AI-triaged maintenance support, rent ledger, and
            daily mess feedback.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E7E5E4] bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          Resident ID: <span className="font-mono">{residentStay.residentId}</span>
        </div>
      </div>

      {/* Top Grid: Digital Room Pass Card + Fee Ledger */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-900 p-6 text-white shadow-2xl shadow-teal-950/20 lg:col-span-7 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-teal-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 left-16 h-40 w-40 rounded-full bg-emerald-400/15 blur-2xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-200 backdrop-blur-sm">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Resident Pass
                </span>
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                  Biometric Active
                </span>
              </div>

              <div>
                <p className="text-xs text-teal-200/80">
                  {residentStay.roomName}
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Room {residentStay.roomNumber}
                  </h2>
                  <span className="rounded-xl bg-white/15 px-3 py-1 font-mono text-sm font-bold text-amber-300">
                    Bed {residentStay.bedLabel}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-stone-200">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-teal-300" />
                  {residentStay.checkIn} → {residentStay.checkOut}
                </span>
                <span>•</span>
                <span>{residentStay.mealPlan}</span>
              </div>

              {/* Wi-Fi Copy Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/30 text-teal-200">
                    <Wifi className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] text-teal-100/75">
                      Wi-Fi SSID: <strong>{residentStay.wifiSsid}</strong>
                    </p>
                    <p className="font-mono text-xs font-bold text-white">
                      {residentStay.wifiPass}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyWifi}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 active:scale-95 ${
                    copiedWifi
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'bg-white text-slate-900 hover:bg-teal-50'
                  }`}
                >
                  {copiedWifi ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Pass</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* QR Gate Pass */}
            <div className="flex shrink-0 flex-col items-center rounded-2xl bg-white p-4 text-slate-900 shadow-lg">
              <div className="relative flex h-28 w-28 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 p-2">
                <svg
                  viewBox="0 0 100 100"
                  className="h-full w-full text-slate-900"
                  aria-label="Digital QR Gate Pass"
                >
                  <rect x="6" y="6" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="14" y="14" width="10" height="10" rx="1.5" fill="currentColor" />
                  <rect x="68" y="6" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="76" y="14" width="10" height="10" rx="1.5" fill="currentColor" />
                  <rect x="6" y="68" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="14" y="76" width="10" height="10" rx="1.5" fill="currentColor" />
                  <rect x="42" y="10" width="8" height="8" fill="currentColor" />
                  <rect x="54" y="14" width="6" height="14" fill="currentColor" />
                  <rect x="40" y="34" width="14" height="8" fill="currentColor" />
                  <rect x="12" y="42" width="12" height="8" fill="currentColor" />
                  <rect x="30" y="48" width="10" height="12" fill="#0D9488" />
                  <rect x="48" y="48" width="14" height="14" rx="2" fill="#0D9488" />
                  <rect x="68" y="42" width="10" height="10" fill="currentColor" />
                  <rect x="82" y="46" width="10" height="16" fill="currentColor" />
                  <rect x="44" y="70" width="10" height="10" fill="currentColor" />
                  <rect x="62" y="68" width="12" height="8" fill="currentColor" />
                  <rect x="78" y="74" width="14" height="16" fill="currentColor" />
                  <rect x="44" y="84" width="16" height="8" fill="currentColor" />
                </svg>
              </div>
              <span className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-slate-600">
                <QrCode className="h-3 w-3 text-teal-600" />
                {residentStay.gateCode}
              </span>
              <span className="text-[10px] text-slate-400">
                Scan at Main Gate & Wing
              </span>
            </div>
          </div>
        </div>

        {/* Fee & Rent Ledger */}
        <div className="card-elevated flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600">
                  Billing & Invoices
                </span>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Fee & Rent Ledger
                </h2>
              </div>
              <Receipt className="h-5 w-5 text-slate-400" />
            </div>

            <div className="mt-4 divide-y divide-[#E7E5E4]">
              {ledger.map((inv) => {
                const isPaid = inv.status === 'Paid';
                return (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 transition-colors hover:bg-stone-50/80 rounded-xl px-2 -mx-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {inv.month}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {inv.id} · Due {inv.dueDate}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-display text-sm font-extrabold text-slate-900">
                          {formatPrice(inv.amount)}
                        </p>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>

                      {isPaid ? (
                        <button
                          type="button"
                          onClick={() => setReceiptInvoice(inv)}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Receipt</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPayingInvoice(inv)}
                          className="btn-primary px-3.5 py-1.5 text-xs"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          <span>Pay Now</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-stone-50 px-4 py-3 text-xs text-slate-500">
            Auto-debit reminders are sent 3 days before due date via WhatsApp &
            Email.
          </div>
        </div>
      </div>

      {/* AI Maintenance Triage + Live Support Tracker + Daily Mess Feedback */}
      <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: AI Maintenance Form + Daily Meal Rating */}
        <div className="space-y-6 lg:col-span-5">
          {/* AI Maintenance & Issue Triage Form */}
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white">
                  <Wrench className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    AI Maintenance & Issue Triage
                  </h2>
                  <p className="text-xs text-slate-500">
                    Describe your issue naturally — AI sets category & ETA
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateTicket} className="mt-5 space-y-4">
              {ticketSuccessMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 animate-fadeIn">
                  {ticketSuccessMsg}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Describe the issue *
                </label>
                <input
                  type="text"
                  required
                  value={issueText}
                  onChange={(e) => setIssueText(e.target.value)}
                  placeholder="e.g., Water heater in Block B bathroom isn't heating"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Optional details or access time
                </label>
                <textarea
                  rows={2}
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  placeholder="Available after 5 PM, locker #4..."
                  className="input-field"
                />
              </div>

              {/* Live AI Triage Preview Badge */}
              {aiTriage && (
                <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-teal-50/70 p-3.5 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-800">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                      AI Live Classification
                    </span>
                    <span className="font-mono text-[11px] font-bold text-teal-700">
                      ETA {aiTriage.estimatedFix}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="rounded-full bg-white px-2.5 py-1 text-slate-800 border border-[#E7E5E4]">
                      Category: <strong>{aiTriage.category}</strong>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 font-bold ${
                        aiTriage.priority === 'High'
                          ? 'bg-rose-100 text-rose-700'
                          : aiTriage.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      Priority: {aiTriage.priority}
                    </span>
                    <span className="rounded-full bg-teal-50 px-2.5 py-1 text-teal-800">
                      {aiTriage.assignee}
                    </span>
                  </div>
                </div>
              )}

              <button type="submit" className="btn-ai w-full py-2.5 text-xs">
                <Plus className="h-4 w-4" />
                <span>Submit AI-Triaged Ticket</span>
              </button>
            </form>
          </div>

          {/* Daily Meal Rating Widget */}
          <div className="card-elevated p-6 bg-gradient-to-br from-white to-amber-50/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Utensils className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Today’s Mess Feedback
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Help our chefs tailor tomorrow’s menu
                  </p>
                </div>
              </div>
              <span className="font-display text-sm font-extrabold text-amber-600">
                {mealRating}.0 ★
              </span>
            </div>

            <div className="mt-4 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    setMealRating(star);
                    setMealSubmitted(false);
                  }}
                  aria-label={`Rate ${star} stars`}
                  className="rounded-lg p-1 transition hover:scale-110 active:scale-95"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= mealRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-stone-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {MEAL_TAGS.map((tag) => {
                const active = selectedMealTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleMealTag(tag)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-amber-500 text-white'
                        : 'border border-[#E7E5E4] bg-white text-slate-600 hover:border-amber-300'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMealSubmitted(true)}
              className="btn-secondary mt-4 w-full py-2 text-xs font-semibold"
            >
              {mealSubmitted ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Thanks! Chef feedback recorded
                </span>
              ) : (
                'Send Meal Rating'
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Live Status Timeline */}
        <div className="card-elevated p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Live Support & Maintenance Timeline
              </h2>
              <p className="text-xs text-slate-500">
                Real-time progress synced with Warden Command Center
              </p>
            </div>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {tickets.length} Total Tickets
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {tickets.map((t) => {
              const progress = STATUS_PROGRESS[t.status] || 25;
              return (
                <div
                  key={t.id}
                  className="rounded-2xl border border-[#E7E5E4] bg-stone-50/70 p-4 transition-all duration-200 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-teal-700">
                          {t.id}
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-[#E7E5E4]">
                          {t.category}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            t.priority === 'High'
                              ? 'bg-rose-100 text-rose-700'
                              : t.priority === 'Medium'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-stone-200 text-slate-700'
                          }`}
                        >
                          {t.priority}
                        </span>
                        {t.estimatedFix && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                            <Sparkles className="h-2.5 w-2.5" />
                            ETA {t.estimatedFix}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900">
                        {t.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {t.room} · {t.notes}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        t.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : t.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {t.status === 'Resolved' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : t.status === 'In Progress' ? (
                        <Clock className="h-3.5 w-3.5" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {t.status}
                    </span>
                  </div>

                  {/* Smooth Progress Timeline Bar */}
                  <div className="mt-4">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                      <div
                        style={{ width: `${progress}%` }}
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          t.status === 'Resolved'
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                            : t.status === 'In Progress'
                            ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                            : 'bg-gradient-to-r from-sky-500 to-teal-500'
                        }`}
                      />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-slate-400">
                      <span className="text-slate-700">Open</span>
                      <span
                        className={
                          t.status === 'In Progress' || t.status === 'Resolved'
                            ? 'text-slate-700'
                            : ''
                        }
                      >
                        In Progress
                      </span>
                      <span
                        className={
                          t.status === 'Resolved' ? 'text-emerald-700' : ''
                        }
                      >
                        Resolved
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pay Now Modal */}
      <Modal
        isOpen={Boolean(payingInvoice)}
        onClose={() => setPayingInvoice(null)}
        title="Instant Rent Checkout"
        subtitle="Encrypted UPI / Card payment gateway (simulated)"
      >
        {payingInvoice && (
          <div className="space-y-4">
            {paymentSuccess ? (
              <div className="py-6 text-center animate-popIn">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <p className="mt-3 font-display text-lg font-bold text-slate-900">
                  Payment Successful!
                </p>
                <p className="text-xs text-slate-500">
                  Ledger updated and receipt generated.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-[#E7E5E4] bg-stone-50 p-4">
                  <p className="text-xs text-slate-500">{payingInvoice.month}</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                    {formatPrice(payingInvoice.amount)}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    Invoice {payingInvoice.id} · Due {payingInvoice.dueDate}
                  </p>
                </div>

                <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-3.5 text-xs text-teal-900">
                  Paying via <strong>UPI Instant Pay (GPay / PhonePe)</strong>{' '}
                  — zero convenience fee.
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setPayingInvoice(null)}
                    className="btn-secondary flex-1 py-2.5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmPay}
                    className="btn-primary flex-1 py-2.5 text-xs"
                  >
                    Confirm & Pay {formatPrice(payingInvoice.amount)}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Download Receipt Modal */}
      <Modal
        isOpen={Boolean(receiptInvoice)}
        onClose={() => setReceiptInvoice(null)}
        title="Official Rent Receipt"
        subtitle={receiptInvoice ? `Invoice ${receiptInvoice.id}` : ''}
      >
        {receiptInvoice && (
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl border border-[#E7E5E4] bg-stone-50 p-5 space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Resident</span>
                <span className="font-semibold text-slate-900">
                  {residentStay.residentName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Room & Bed</span>
                <span className="font-semibold text-slate-900">
                  Room {residentStay.roomNumber} · {residentStay.bedLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Description</span>
                <span className="font-semibold text-slate-900">
                  {receiptInvoice.month}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Paid On</span>
                <span className="font-semibold text-slate-900">
                  {receiptInvoice.paidOn}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Method</span>
                <span className="font-semibold text-slate-900">
                  {receiptInvoice.method}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E7E5E4] pt-2.5">
                <span className="font-bold text-slate-900">Total Paid</span>
                <span className="font-display text-lg font-extrabold text-emerald-700">
                  {formatPrice(receiptInvoice.amount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary w-full py-2.5 text-xs"
            >
              <Download className="h-4 w-4" />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
