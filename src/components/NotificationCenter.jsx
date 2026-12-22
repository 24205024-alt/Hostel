import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Mail,
  Megaphone,
  MessageSquare,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import BroadcastModal from './BroadcastModal';

const API_BASE =
  (import.meta.env?.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export default function NotificationCenter() {
  const [settings, setSettings] = useState({
    gmailEnabled: true,
    whatsappEnabled: true,
  });
  const [logs, setLogs] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');
  const [broadcastOpen, setBroadcastOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const [settingsRes, logsRes] = await Promise.all([
          fetch(`${API_BASE}/api/notifications/settings`),
          fetch(`${API_BASE}/api/notifications/logs`),
        ]);
        if (settingsRes.ok && active) {
          setSettings(await settingsRes.json());
        }
        if (logsRes.ok && active) {
          setLogs(await logsRes.json());
        }
      } catch {
        // Backend may not be started yet during frontend-only preview
      }
    }

    loadInitial();

    const socket = io(API_BASE, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
    });

    socket.on('connect', () => {
      if (active) setSocketConnected(true);
    });
    socket.on('disconnect', () => {
      if (active) setSocketConnected(false);
    });
    socket.on('notification:log', (newLog) => {
      if (!active) return;
      setLogs((prev) => [newLog, ...prev].slice(0, 50));
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const toggleSetting = async (key) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/notifications/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw new Error('Failed to update notification settings');
    } catch {
      setError('Settings updated locally (start Express server to persist).');
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/notifications/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
    } catch {
      setError(
        'Could not reach Express server at http://localhost:5000. Run `npm start` inside /server.'
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <section className="mt-10 rounded-3xl border border-[#E7E5E4] bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E7E5E4] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Real-Time Notification Center
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  socketConnected
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-stone-100 text-slate-500'
                }`}
              >
                {socketConnected ? (
                  <>
                    <Wifi className="h-3 w-3" /> Live Socket
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3" /> Offline
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Toggle Gmail & WhatsApp alerts, test delivery, or broadcast to all
              active residents.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${testing ? 'animate-spin' : ''}`} />
            <span>{testing ? 'Testing...' : 'Test Connections'}</span>
          </button>

          <button
            type="button"
            onClick={() => setBroadcastOpen(true)}
            className="btn-primary px-4 py-2 text-xs"
          >
            <Megaphone className="h-3.5 w-3.5" />
            <span>Send Broadcast Alert</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Channel Toggles */}
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <div className="flex items-center justify-between rounded-2xl border border-[#E7E5E4] bg-stone-50/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                Gmail SMTP Alerts
              </p>
              <p className="text-xs text-slate-500">
                Responsive HTML emails for allocations, tickets & rent
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.gmailEnabled}
            onClick={() => toggleSetting('gmailEnabled')}
            className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${
              settings.gmailEnabled ? 'bg-teal-600' : 'bg-stone-300'
            }`}
          >
            <span
              className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform duration-200 ${
                settings.gmailEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E7E5E4] bg-stone-50/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900">
                WhatsApp Cloud API
              </p>
              <p className="text-xs text-slate-500">
                Instant Meta / Twilio WhatsApp alerts to phones
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.whatsappEnabled}
            onClick={() => toggleSetting('whatsappEnabled')}
            className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${
              settings.whatsappEnabled ? 'bg-teal-600' : 'bg-stone-300'
            }`}
          >
            <span
              className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform duration-200 ${
                settings.whatsappEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Delivery Status Logs */}
      <div className="border-t border-[#E7E5E4] px-5 py-4 sm:px-6">
        <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
          Live Delivery Logs ({logs.length})
        </h3>

        {logs.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            No notifications dispatched yet. Click “Test Connections” or “Send
            Broadcast Alert” to see live delivery logs.
          </p>
        ) : (
          <div className="mt-3 max-h-64 overflow-y-auto divide-y divide-[#E7E5E4]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      log.status === 'Sent'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {log.status === 'Sent' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertCircle className="h-3 w-3" />
                    )}
                    {log.status}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {log.channel}
                  </span>
                  <span className="text-slate-500">→ {log.recipient}</span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="font-mono">{log.eventType}</span>
                  <span>
                    {new Date(log.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BroadcastModal
        isOpen={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
      />
    </section>
  );
}
