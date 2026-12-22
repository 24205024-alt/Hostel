import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  Megaphone,
  MessageSquare,
  Send,
} from 'lucide-react';
import Modal from './Modal';
import { useHostel } from '../context/HostelContext';

const API_BASE =
  (import.meta.env?.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const CATEGORIES = [
  'Mess / Daily Menu',
  'Emergency',
  'Maintenance Notice',
  'Community Event',
];

export default function BroadcastModal({ isOpen, onClose, onBroadcastSent }) {
  const { residents } = useHostel();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Mess / Daily Menu');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeResidents = residents.filter((r) => r.status !== 'Checked Out');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setSending(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch(`${API_BASE}/api/notifications/broadcast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          category,
          message: message.trim(),
          recipients: activeResidents.map((r) => ({
            name: r.name,
            email: r.email,
            phone: r.phone,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      setSuccessMsg(
        `Broadcast queued for ${activeResidents.length} active residents (${data.count || 0} channel deliveries).`
      );
      onBroadcastSent?.(data);
      setTitle('');
      setMessage('');
    } catch (err) {
      setError(
        err?.message?.includes('fetch')
          ? 'Cannot reach notification server at http://localhost:5000. Start the Express server first.'
          : err.message
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-lg"
      title="Send Broadcast Alert"
      subtitle={`Simulcast via Gmail + WhatsApp to ${activeResidents.length} active residents`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 animate-fadeIn">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 animate-popIn">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-slate-600">
          <Megaphone className="h-4 w-4 text-teal-600 shrink-0" />
          <span>Channels:</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-800 border border-stone-200">
            <Mail className="h-3 w-3 text-rose-500" /> Gmail
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-800 border border-stone-200">
            <MessageSquare className="h-3 w-3 text-emerald-600" /> WhatsApp
          </span>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Alert Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Announcement Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Special Sunday Dinner & Rooftop Movie Night"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Message Body *
          </label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write the announcement to send to all active residents..."
            className="input-field"
          />
        </div>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex-1 py-2.5 text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={sending}
            className="btn-primary flex-1 py-2.5 text-xs disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{sending ? 'Broadcasting...' : 'Send Broadcast Alert'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
