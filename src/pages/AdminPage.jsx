import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileBadge,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import NotificationCenter from '../components/NotificationCenter';
import { generateRentReminders } from '../utils/aiHelpers';

const RESIDENT_FILTERS = ['All', 'Checked In', 'Check-In Today', 'Checked Out'];
const TICKET_TABS = ['All', 'Open', 'In Progress', 'Resolved'];

export default function AdminPage() {
  const {
    activeRole,
    setActiveRole,
    rooms,
    residents,
    assignResidentBed,
    checkoutResident,
    tickets,
    updateTicketStatus,
    ledger,
    formatPrice,
  } = useHostel();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [ticketTab, setTicketTab] = useState('All');

  const [drawerState, setDrawerState] = useState(null);
  const [assignRoomCode, setAssignRoomCode] = useState('204');
  const [assignBedLabel, setAssignBedLabel] = useState('A2');

  const [remindersModalOpen, setRemindersModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [dispatchedAll, setDispatchedAll] = useState(false);

  const kpis = useMemo(() => {
    const allBeds = rooms.flatMap((r) => r.beds);
    const totalBeds = allBeds.length;
    const occupiedBeds = allBeds.filter((b) => b.status === 'occupied').length;
    const occupancyRate =
      totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
    const pendingCheckins = residents.filter(
      (r) => r.status === 'Check-In Today'
    ).length;
    const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
    const urgentTickets = tickets.filter(
      (t) => t.status !== 'Resolved' && t.priority === 'High'
    ).length;

    const dueLedgerSum = ledger
      .filter((l) => l.status !== 'Paid')
      .reduce((acc, l) => acc + l.amount, 0);
    const dueResidentExtra =
      residents.filter(
        (r) => r.rentStatus === 'Due Soon' && r.status !== 'Checked Out'
      ).length * 6000;
    const pendingRentTotal = Math.max(dueLedgerSum, dueResidentExtra);

    return {
      totalBeds,
      occupiedBeds,
      occupancyRate,
      pendingCheckins,
      openTickets,
      urgentTickets,
      pendingRentTotal,
    };
  }, [rooms, residents, tickets, ledger]);

  // TODO: Connect LLM API endpoint here (POST /api/ai/admin-briefing & /api/ai/draft-reminders)
  const draftedReminders = useMemo(
    () => generateRentReminders(residents, kpis.pendingRentTotal),
    [residents, kpis.pendingRentTotal]
  );

  const filteredResidents = useMemo(() => {
    return residents.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          r.name.toLowerCase().includes(q) ||
          r.room.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [residents, statusFilter, searchQuery]);

  const filteredTickets = useMemo(() => {
    if (ticketTab === 'All') return tickets;
    return tickets.filter((t) => t.status === ticketTab);
  }, [tickets, ticketTab]);

  const openDrawer = (type, resident) => {
    setAssignRoomCode(
      resident.room !== 'Unassigned' ? resident.room : rooms[0].code
    );
    setAssignBedLabel(resident.bed !== '—' ? resident.bed : 'A1');
    setDrawerState({ type, resident });
  };

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    if (!drawerState?.resident) return;
    assignResidentBed(drawerState.resident.id, assignRoomCode, assignBedLabel);
    setDrawerState(null);
  };

  const handleConfirmCheckout = () => {
    if (!drawerState?.resident) return;
    checkoutResident(drawerState.resident.id);
    setDrawerState(null);
  };

  const handleCopyReminder = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (activeRole === 'guest') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 animate-fadeIn">
        <div className="card-elevated p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-lg shadow-indigo-600/20">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
            Warden Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            You are currently viewing HavenStay in <strong>Guest / Resident</strong>{' '}
            mode. Switch to <strong>Warden / Admin</strong> mode to access live
            occupancy metrics, resident dues, and the housekeeping queue.
          </p>
          <button
            type="button"
            onClick={() => setActiveRole('admin')}
            className="btn-ai mt-6 px-6 py-3 text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>Switch to Warden / Admin Mode</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="ai-badge">
            <LayoutDashboard className="h-3.5 w-3.5" />
            Warden & Admin AI Command Center
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Property Operations Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            AI daily briefing, live occupancy roster, and prioritized maintenance
            queue.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[#E7E5E4] bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          Shift Warden: <strong>Meenakshi K.</strong>
        </div>
      </div>

      {/* AI Daily Briefing Banner */}
      <section className="mt-7 relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-r from-indigo-600 via-teal-600 to-emerald-600 p-6 text-white shadow-xl shadow-indigo-900/10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              AI Daily Briefing · Live Snapshot
            </div>
            <h2 className="font-display text-lg font-extrabold sm:text-xl">
              {kpis.occupancyRate}% Occupancy • {kpis.pendingCheckins} Check-in
              {kpis.pendingCheckins !== 1 ? 's' : ''} Today • {kpis.urgentTickets}{' '}
              Urgent Ticket{kpis.urgentTickets !== 1 ? 's' : ''} •{' '}
              {formatPrice(kpis.pendingRentTotal)} Pending Rent
            </h2>
            <p className="text-xs text-teal-50/90 max-w-2xl">
              AI Recommendation: Prioritize Room 302 hot-water plumbing check
              before 2 PM and dispatch automated UPI rent nudges to{' '}
              {draftedReminders.length} due resident
              {draftedReminders.length !== 1 ? 's' : ''}.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDispatchedAll(false);
              setRemindersModalOpen(true);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs font-bold text-slate-900 shadow-lg transition-all duration-200 hover:bg-indigo-50 active:scale-95"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span>Generate Automated Rent Reminders</span>
          </button>
        </div>
      </section>

      {/* 1. Animated KPI Stat Cards */}
      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Hostel Beds"
          value={kpis.totalBeds}
          subtitle={`${kpis.occupiedBeds} occupied · ${
            kpis.totalBeds - kpis.occupiedBeds
          } available`}
          icon={BedDouble}
          accent="teal"
          progress={kpis.occupancyRate}
        />

        <StatCard
          title="Live Occupancy Rate"
          value={`${kpis.occupancyRate}%`}
          subtitle="Target monthly benchmark: 85%"
          trend="+4.2%"
          accent="sky"
          circularProgress={kpis.occupancyRate}
        />

        <StatCard
          title="Check-Ins Today"
          value={kpis.pendingCheckins}
          subtitle="Awaiting front-desk keycard handoff"
          icon={UserCheck}
          accent="amber"
        />

        <StatCard
          title="Open Service Tickets"
          value={kpis.openTickets}
          subtitle={`${kpis.urgentTickets} AI-flagged High priority`}
          icon={Wrench}
          accent={kpis.openTickets > 2 ? 'rose' : 'teal'}
        />
      </div>

      {/* 2. Live Occupancy & Resident Directory */}
      <section className="mt-10 rounded-3xl border border-[#E7E5E4] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E7E5E4] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Resident Directory & Bed Roster
            </h2>
            <p className="text-xs text-slate-500">
              Search residents, verify uploaded IDs, or assign/check-out beds
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, room, ID..."
                className="input-field w-56 pl-9 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#E7E5E4] bg-stone-50 p-1">
              {RESIDENT_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    statusFilter === f
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7E5E4] bg-stone-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Resident</th>
                <th className="px-4 py-3.5">Room & Bed</th>
                <th className="px-4 py-3.5">Stay Status</th>
                <th className="px-4 py-3.5">Rent</th>
                <th className="px-4 py-3.5">KYC</th>
                <th className="px-6 py-3.5 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4]">
              {filteredResidents.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No residents match your current search or filter.
                  </td>
                </tr>
              ) : (
                filteredResidents.map((res) => (
                  <tr
                    key={res.id}
                    className="transition-colors duration-150 hover:bg-stone-50/90"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 font-display text-xs font-bold text-teal-700">
                          {res.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {res.name}
                          </p>
                          <p className="text-xs text-slate-500">{res.phone}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {res.room === 'Unassigned'
                          ? 'Unassigned'
                          : `Rm ${res.room} · ${res.bed}`}
                      </span>
                      <p className="text-[11px] text-slate-500">
                        {res.roomType}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          res.status === 'Checked In'
                            ? 'bg-emerald-50 text-emerald-700'
                            : res.status === 'Check-In Today'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-100 text-slate-600'
                        }`}
                      >
                        {res.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          res.rentStatus === 'Paid'
                            ? 'bg-teal-50 text-teal-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {res.rentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      {res.kycVerified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <Clock className="h-3.5 w-3.5" />
                          Pending
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDrawer('assign', res)}
                          className="btn-secondary px-2.5 py-1.5 text-[11px]"
                        >
                          Assign Bed
                        </button>
                        <button
                          type="button"
                          onClick={() => openDrawer('id', res)}
                          className="btn-secondary px-2.5 py-1.5 text-[11px]"
                        >
                          View ID
                        </button>
                        {res.status !== 'Checked Out' && (
                          <button
                            type="button"
                            onClick={() => openDrawer('checkout', res)}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-95"
                          >
                            Check-Out
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Smart Complaint & Housekeeping Queue */}
      <section className="mt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Smart Complaint & Housekeeping Queue
            </h2>
            <p className="text-xs text-slate-500">
              AI-assigned priority tags & resolution ETAs — click to update
              ticket state
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E7E5E4] bg-white p-1 shadow-sm">
            {TICKET_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTicketTab(tab)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  ticketTab === tab
                    ? 'bg-gradient-to-r from-teal-600 to-emerald-500 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-stone-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTickets.map((ticket) => {
            const isResolved = ticket.status === 'Resolved';
            return (
              <div
                key={ticket.id}
                className={`card-elevated flex flex-col justify-between p-5 ${
                  isResolved ? 'opacity-80 bg-stone-50/80' : 'bg-white'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-teal-700">
                        {ticket.id}
                      </span>
                      <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {ticket.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          ticket.priority === 'High'
                            ? 'bg-rose-100 text-rose-700'
                            : ticket.priority === 'Medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-200 text-slate-700'
                        }`}
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        AI {ticket.priority}
                      </span>
                      {ticket.estimatedFix && (
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-700">
                          ETA {ticket.estimatedFix}
                        </span>
                      )}
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isResolved
                          ? 'bg-emerald-100 text-emerald-800'
                          : ticket.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-base font-bold text-slate-900">
                    {ticket.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {ticket.room} · Reported by <strong>{ticket.resident}</strong>{' '}
                    · {ticket.createdAt}
                  </p>
                  <p className="mt-2 rounded-xl bg-stone-50 px-3 py-2 text-xs text-slate-600">
                    {ticket.notes}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#E7E5E4] pt-3.5">
                  {ticket.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() => updateTicketStatus(ticket.id, 'In Progress')}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      <Clock className="h-3.5 w-3.5 text-amber-600" />
                      <span>Start Work</span>
                    </button>
                  )}

                  {!isResolved ? (
                    <button
                      type="button"
                      onClick={() => updateTicketStatus(ticket.id, 'Resolved')}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark Resolved</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <ClipboardCheck className="h-4 w-4" />
                      Completed
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Real-Time Gmail + WhatsApp Notification Center */}
      <NotificationCenter />

      {/* AI-Drafted Automated Rent Reminders Modal */}
      <Modal
        isOpen={remindersModalOpen}
        onClose={() => setRemindersModalOpen(false)}
        maxWidth="max-w-2xl"
        title="AI-Drafted Rent Reminders"
        subtitle="Personalized WhatsApp & Email messages for residents with upcoming dues"
      >
        <div className="space-y-4">
          {dispatchedAll && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 animate-popIn">
              Queued {draftedReminders.length} WhatsApp & Email reminders via
              notification gateway (simulated).
            </div>
          )}

          {draftedReminders.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              All active residents are currently paid up!
            </p>
          ) : (
            draftedReminders.map((item) => (
              <div
                key={item.residentId}
                className="rounded-2xl border border-[#E7E5E4] bg-stone-50/80 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900">
                      {item.name} · Room {item.room} (Bed {item.bed})
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.phone} · {item.email}
                    </p>
                  </div>
                  <span className="ai-badge">
                    <Sparkles className="h-3 w-3" />
                    AI Drafted
                  </span>
                </div>

                <div className="rounded-xl border border-[#E7E5E4] bg-white p-3">
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700">
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" />
                      WhatsApp Message
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyReminder(`${item.residentId}-wa`, item.whatsappDraft)
                      }
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900"
                    >
                      {copiedId === `${item.residentId}-wa` ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {item.whatsappDraft}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E7E5E4] bg-white p-3">
                  <div className="flex items-center justify-between text-[11px] font-bold text-indigo-700">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      Email Subject: {item.emailSubject}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {item.emailBody}
                  </p>
                </div>
              </div>
            ))
          )}

          {draftedReminders.length > 0 && (
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRemindersModalOpen(false)}
                className="btn-secondary flex-1 py-2.5 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setDispatchedAll(true)}
                className="btn-ai flex-1 py-2.5 text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send All {draftedReminders.length} Reminders</span>
              </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Slide-Over Action Drawer (Assign Bed / View ID / Check-Out) */}
      <Modal
        isOpen={Boolean(drawerState)}
        onClose={() => setDrawerState(null)}
        variant="drawer"
        maxWidth="max-w-md"
        title={
          drawerState?.type === 'assign'
            ? 'Assign Room & Bunk'
            : drawerState?.type === 'id'
            ? 'Resident KYC & ID Proof'
            : 'Confirm Resident Check-Out'
        }
        subtitle={drawerState?.resident?.name}
      >
        {drawerState?.type === 'assign' && (
          <form onSubmit={handleAssignSubmit} className="space-y-4">
            <div className="rounded-2xl border border-[#E7E5E4] bg-stone-50 p-4 text-xs text-slate-600">
              Assigning bed for{' '}
              <strong className="text-slate-900">
                {drawerState.resident.name}
              </strong>{' '}
              ({drawerState.resident.roomType})
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Select Room
              </label>
              <select
                value={assignRoomCode}
                onChange={(e) => setAssignRoomCode(e.target.value)}
                className="input-field"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.code}>
                    Room {r.code} — {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Bed Label
              </label>
              <select
                value={assignBedLabel}
                onChange={(e) => setAssignBedLabel(e.target.value)}
                className="input-field"
              >
                {['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Q1'].map((lbl) => (
                  <option key={lbl} value={lbl}>
                    Bed {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2.5 pt-3">
              <button
                type="button"
                onClick={() => setDrawerState(null)}
                className="btn-secondary flex-1 py-2.5 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary flex-1 py-2.5 text-xs">
                Confirm Assignment
              </button>
            </div>
          </form>
        )}

        {drawerState?.type === 'id' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E7E5E4] bg-stone-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white">
                  <FileBadge className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-slate-900">
                    {drawerState.resident.idType}
                  </p>
                  <p className="text-xs text-slate-500">
                    {drawerState.resident.email} · {drawerState.resident.phone}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white p-6 text-center text-xs text-slate-500">
                Encrypted Government ID Preview Placeholder
                <span className="mt-1 block font-mono text-[11px] text-teal-700">
                  KYC Status:{' '}
                  {drawerState.resident.kycVerified
                    ? 'VERIFIED ✓'
                    : 'AWAITING DOCUMENT'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDrawerState(null)}
              className="btn-primary w-full py-2.5 text-xs"
            >
              Close ID Viewer
            </button>
          </div>
        )}

        {drawerState?.type === 'checkout' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs leading-relaxed text-rose-900">
              Checking out <strong>{drawerState.resident.name}</strong> from{' '}
              <strong>
                Room {drawerState.resident.room} · Bed {drawerState.resident.bed}
              </strong>{' '}
              will deactivate their biometric gate pass and mark their stay as
              Checked Out.
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDrawerState(null)}
                className="btn-secondary flex-1 py-2.5 text-xs"
              >
                Keep Active
              </button>
              <button
                type="button"
                onClick={handleConfirmCheckout}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700 active:scale-95"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Complete Check-Out</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
