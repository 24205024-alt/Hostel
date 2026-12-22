import express from 'express';
import { sendGmailNotification } from '../services/emailService.js';
import { sendWhatsAppNotification } from '../services/whatsappService.js';

export function createNotificationRouter(io) {
  const router = express.Router();

  // In-memory settings & delivery logs (replace with MongoDB/PostgreSQL in production)
  let settings = {
    gmailEnabled: true,
    whatsappEnabled: true,
  };

  const logs = [];

  function recordLog(entry) {
    const logItem = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    logs.unshift(logItem);
    if (logs.length > 100) logs.pop();

    io.emit('notification:log', logItem);
    return logItem;
  }

  async function dispatchDualChannel({ eventType, emailTo, whatsappTo, payload }) {
    const results = [];

    if (settings.gmailEnabled && emailTo) {
      try {
        const res = await sendGmailNotification({
          to: emailTo,
          eventType,
          payload,
        });
        results.push(
          recordLog({
            channel: 'Gmail',
            eventType,
            recipient: emailTo,
            status: 'Sent',
            detail: res.subject,
          })
        );
      } catch (err) {
        results.push(
          recordLog({
            channel: 'Gmail',
            eventType,
            recipient: emailTo,
            status: 'Failed',
            detail: err.message,
          })
        );
      }
    }

    if (settings.whatsappEnabled && whatsappTo) {
      try {
        const res = await sendWhatsAppNotification({
          to: whatsappTo,
          eventType,
          payload,
        });
        results.push(
          recordLog({
            channel: 'WhatsApp',
            eventType,
            recipient: whatsappTo,
            status: 'Sent',
            detail: `Delivered via ${res.provider}`,
          })
        );
      } catch (err) {
        results.push(
          recordLog({
            channel: 'WhatsApp',
            eventType,
            recipient: whatsappTo,
            status: 'Failed',
            detail: err.message,
          })
        );
      }
    }

    return results;
  }

  router.get('/settings', (_req, res) => {
    res.json(settings);
  });

  router.put('/settings', (req, res) => {
    const { gmailEnabled, whatsappEnabled } = req.body || {};
    if (typeof gmailEnabled === 'boolean') settings.gmailEnabled = gmailEnabled;
    if (typeof whatsappEnabled === 'boolean') {
      settings.whatsappEnabled = whatsappEnabled;
    }
    res.json(settings);
  });

  router.get('/logs', (_req, res) => {
    res.json(logs);
  });

  // Test Gmail + WhatsApp connectivity
  router.post('/test', async (req, res) => {
    const emailTo = req.body?.email || process.env.WARDEN_EMAIL;
    const whatsappTo = req.body?.phone || process.env.WARDEN_WHATSAPP;

    const results = await dispatchDualChannel({
      eventType: 'broadcast',
      emailTo,
      whatsappTo,
      payload: {
        category: 'System Test',
        title: 'HavenStay Notification Connection Test',
        message:
          'Your Gmail SMTP and WhatsApp Cloud API integration is connected and working.',
      },
    });

    io.emit('notification:toast', {
      title: 'Connection Test Completed',
      results,
    });

    res.json({ ok: true, results });
  });

  // Trigger event-based notifications (room_allocation, ticket_created, ticket_updated, rent_reminder)
  router.post('/trigger', async (req, res) => {
    const { eventType, emailTo, whatsappTo, payload } = req.body || {};
    if (!eventType || !payload) {
      return res
        .status(400)
        .json({ error: 'eventType and payload are required.' });
    }

    const targetEmail =
      eventType === 'ticket_created'
        ? emailTo || process.env.WARDEN_EMAIL
        : emailTo;
    const targetWhatsapp =
      eventType === 'ticket_created'
        ? whatsappTo || process.env.WARDEN_WHATSAPP
        : whatsappTo;

    const results = await dispatchDualChannel({
      eventType,
      emailTo: targetEmail,
      whatsappTo: targetWhatsapp,
      payload,
    });

    io.emit('notification:toast', {
      title: `Event: ${eventType}`,
      results,
    });

    res.json({ ok: true, results });
  });

  // Broadcast custom announcement to all active residents
  router.post('/broadcast', async (req, res) => {
    const { title, category, message, recipients = [] } = req.body || {};
    if (!title || !message) {
      return res
        .status(400)
        .json({ error: 'title and message are required for broadcast.' });
    }

    const allResults = [];
    for (const r of recipients) {
      const resList = await dispatchDualChannel({
        eventType: 'broadcast',
        emailTo: r.email,
        whatsappTo: r.phone,
        payload: { title, category, message },
      });
      allResults.push(...resList);
    }

    io.emit('notification:toast', {
      title: `Broadcast Sent: ${title}`,
      count: allResults.length,
    });

    res.json({ ok: true, count: allResults.length, results: allResults });
  });

  return router;
}
