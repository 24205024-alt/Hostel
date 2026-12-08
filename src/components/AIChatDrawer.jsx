import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Bot,
  ChevronDown,
  Send,
  ShieldAlert,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useHostel } from '../context/HostelContext';
import { HOUSE_RULES, TODAY_MESS_MENU } from '../data/mockData';
import { callHostelAI, getConfiguredApiKey } from '../services/aiService';

const GUEST_PROMPTS = [
  'Find a quiet AC bunk',
  "What's on today's mess menu?",
  "Water heater in Room 101 isn't working",
  'How does this AI hostel app help me?',
];

const ADMIN_PROMPTS = [
  "Show today's occupancy & check-in summary",
  'Which residents have pending rent dues?',
  'Draft WhatsApp reminders for overdue fees',
  'List high-priority maintenance complaints',
];

export default function AIChatDrawer() {
  const {
    rooms,
    residents,
    tickets,
    ledger,
    residentStay,
    submitTicket,
    selectBedDirect,
    formatPrice,
  } = useHostel();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [activeRole, setActiveRole] = useState('guest'); // 'guest' | 'admin'
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'ai',
      role: 'guest',
      text: "Hi! I'm HavenAI, your live 24/7 Guest & Resident Concierge. Ask me to find an available bed, check today's mess menu, share Wi-Fi/house rules, or log a maintenance ticket.",
    },
  ]);

  const scrollRef = useRef(null);
  const hasApiKey = Boolean(getConfiguredApiKey());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking, isOpen]);

  const handleRoleChange = (nextRole) => {
    if (nextRole === activeRole) return;
    setActiveRole(nextRole);
    setMessages((prev) => [
      ...prev,
      {
        id: `switch-${Date.now()}`,
        sender: 'ai',
        role: nextRole,
        text:
          nextRole === 'guest'
            ? 'Switched to Guest / Resident Concierge. Ask me about available beds, mess menu, Wi-Fi, house rules, or room issues.'
            : 'Switched to Warden / Admin Co-Pilot. Ask for live occupancy, pending rent dues, WhatsApp reminder drafts, or complaint priorities.',
      },
    ]);
  };

  const buildPageContext = (role) => {
    if (role === 'admin') {
      const allBeds = rooms.flatMap((r) => r.beds);
      const occupied = allBeds.filter((b) => b.status === 'occupied').length;
      return {
        occupancyPercent: Math.round(
          (occupied / Math.max(1, allBeds.length)) * 100
        ),
        occupiedBeds: occupied,
        totalBeds: allBeds.length,
        rooms: rooms.map((r) => ({
          code: r.code,
          name: r.name,
          type: r.type,
          ac: r.ac,
          pricePerNight: r.pricePerNight,
          availableBeds: r.beds
            .filter((b) => b.status === 'available')
            .map((b) => b.label),
          occupiedCount: r.beds.filter((b) => b.status === 'occupied').length,
        })),
        residents: residents.map((r) => ({
          id: r.id,
          name: r.name,
          room: r.room,
          bed: r.bed,
          status: r.status,
          rentStatus: r.rentStatus,
          phone: r.phone,
        })),
        tickets: tickets.map((t) => ({
          id: t.id,
          title: t.title,
          category: t.category,
          priority: t.priority,
          status: t.status,
          room: t.room,
        })),
      };
    }

    // Guest context: strictly excludes other residents' names, phones, or dues
    return {
      rooms: rooms.map((r) => ({
        code: r.code,
        name: r.name,
        type: r.type,
        ac: r.ac,
        pricePerNight: r.pricePerNight,
        monthlyRate: r.monthlyRate,
        availableBeds: r.beds
          .filter((b) => b.status === 'available')
          .map((b) => `${r.code}-${b.label} (${b.tier})`),
      })),
      messMenu: TODAY_MESS_MENU.highlights,
      houseRules: HOUSE_RULES.map((h) => `${h.title}: ${h.summary}`),
      myStay: {
        residentName: residentStay.residentName,
        roomNumber: residentStay.roomNumber,
        bedLabel: residentStay.bedLabel,
        wifiSsid: residentStay.wifiSsid,
        wifiPass: residentStay.wifiPass,
      },
      myInvoices: ledger,
    };
  };

  const findBedByTag = (tag) => {
    if (!tag) return null;
    const [roomCode, bedLabel] = tag.split('-');
    const room =
      rooms.find((r) => r.code === roomCode) ||
      rooms.find((r) => r.beds.some((b) => b.status === 'available'));
    if (!room) return null;
    const bed =
      room.beds.find(
        (b) => b.label.toUpperCase() === (bedLabel || '').toUpperCase()
      ) ||
      room.beds.find((b) => b.status === 'available') ||
      room.beds[0];
    return { room, bed };
  };

  const sendPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      role: activeRole,
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsThinking(true);

    const res = await callHostelAI({
      userMessage: trimmed,
      role: activeRole,
      featureType: 'chat',
      pageContext: buildPageContext(activeRole),
      chatHistory: messages.slice(-6),
    });

    let actionCard = null;

    if (res.bookBedTag && activeRole === 'guest') {
      const match = findBedByTag(res.bookBedTag);
      if (match) {
        actionCard = {
          type: 'book-bed',
          room: match.room,
          bed: match.bed,
          title: `Reserve Bed ${match.room.code}-${match.bed.label}`,
          subtitle: `${match.room.name} · ${formatPrice(
            match.room.pricePerNight
          )}/night`,
          cta: `Book Bed ${match.bed.label}`,
        };
      }
    } else if (res.createTicketTag && activeRole === 'guest') {
      const created = submitTicket({
        title: trimmed.slice(0, 72),
        category: res.createTicketTag.category,
        priority: res.createTicketTag.priority,
        notes: 'Logged & triaged live by HavenAI.',
      });
      actionCard = {
        type: 'ticket-created',
        title: `${created.id} Created · ${res.createTicketTag.category}`,
        subtitle: `Priority: ${res.createTicketTag.priority}`,
        cta: 'Track Ticket in My Stay',
      };
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        role: activeRole,
        isError: Boolean(res.error),
        text: res.error || res.text,
        actionCard,
      },
    ]);
    setIsThinking(false);
  };

  const handleActionClick = (card) => {
    if (card.type === 'book-bed') {
      selectBedDirect(card.room, card.bed);
      setIsOpen(false);
      navigate('/book');
    } else if (card.type === 'ticket-created') {
      setIsOpen(false);
      navigate('/my-stay');
    }
  };

  const prompts = activeRole === 'guest' ? GUEST_PROMPTS : ADMIN_PROMPTS;

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open HavenAI Co-Pilot"
          className="group fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-teal-500 to-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 animate-pulseSoft transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
        >
          <Sparkles className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
          <span className="hidden sm:inline">HavenAI Co-Pilot</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px] animate-fadeIn"
          />

          <aside
            role="dialog"
            aria-label="HavenAI Assistant Drawer"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/60 bg-white/85 shadow-2xl backdrop-blur-md animate-slideInRight"
          >
            {/* Header + Role Dropdown */}
            <div className="border-b border-[#E7E5E4] bg-white/80 px-5 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-teal-500 to-emerald-500 text-white shadow-md shadow-indigo-600/20">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-extrabold text-slate-900">
                      HavenAI Co-Pilot
                    </h2>
                    <p className="text-[11px] font-medium text-slate-500">
                      Live LLM ·{' '}
                      {activeRole === 'guest'
                        ? 'Guest & Resident Concierge'
                        : 'Warden & Admin Operations'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close AI drawer"
                  className="rounded-xl p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3.5 flex items-center gap-2">
                <div className="relative flex-1">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                    {activeRole === 'guest' ? (
                      <User className="h-3.5 w-3.5 text-teal-600" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5 text-indigo-600" />
                    )}
                  </div>
                  <select
                    aria-label="Select AI Assistant Role"
                    value={activeRole}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-[#E7E5E4] bg-stone-50 py-2 pl-9 pr-8 text-xs font-bold text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/25"
                  >
                    <option value="guest">Guest / Resident Concierge</option>
                    <option value="admin">Warden / Admin Co-Pilot</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>

                <span
                  className={`shrink-0 rounded-xl px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider ${
                    activeRole === 'admin'
                      ? 'bg-gradient-to-r from-indigo-600 to-teal-600 text-white'
                      : 'bg-teal-50 text-teal-800 ring-1 ring-teal-600/20'
                  }`}
                >
                  {activeRole === 'admin' ? 'Staff Mode' : 'Guest Mode'}
                </span>
              </div>

              {!hasApiKey && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>Add your API key to .env to activate live AI</span>
                </div>
              )}
            </div>

            {/* Messages Thread */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col animate-fadeIn ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-slate-900 text-white rounded-br-sm'
                        : msg.isError
                        ? 'border border-rose-200 bg-rose-50 text-rose-800 rounded-bl-sm'
                        : 'border border-[#E7E5E4] bg-white text-slate-700 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actionCard && (
                    <div className="mt-2 w-[88%] rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-teal-50/70 p-3.5 shadow-sm animate-popIn">
                      <div className="flex items-start gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white">
                          {msg.actionCard.type === 'book-bed' ? (
                            <BedDouble className="h-4 w-4" />
                          ) : (
                            <Wrench className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xs font-bold text-slate-900">
                            {msg.actionCard.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-600">
                            {msg.actionCard.subtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleActionClick(msg.actionCard)}
                        className="btn-ai mt-3 w-full py-2 text-xs"
                      >
                        <span>{msg.actionCard.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {isThinking && (
                <div className="flex items-center gap-2 rounded-2xl border border-[#E7E5E4] bg-white px-4 py-3 w-fit shadow-sm animate-fadeIn">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600 animate-spin" />
                  <span className="text-[11px] font-semibold text-slate-500">
                    AI is thinking
                  </span>
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-bounce" />
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-bounce"
                      style={{ animationDelay: '120ms' }}
                    />
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce"
                      style={{ animationDelay: '240ms' }}
                    />
                  </span>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips + Input */}
            <div className="border-t border-[#E7E5E4] bg-white/90 p-4">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {prompts.map((p) => (
                  <button
                    key={`${activeRole}-${p}`}
                    type="button"
                    onClick={() => sendPrompt(p)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
                      activeRole === 'admin'
                        ? 'border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100'
                        : 'border-teal-200 bg-teal-50/70 text-teal-800 hover:bg-teal-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPrompt(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    activeRole === 'guest'
                      ? 'Ask about beds, mess menu, Wi-Fi, or issues...'
                      : 'Ask for occupancy, pending rent, or tickets...'
                  }
                  className="input-field flex-1 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isThinking}
                  aria-label="Send message"
                  className="btn-ai h-10 w-10 shrink-0 p-0 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
