// Modular WhatsApp Notification Service
// Supports Meta WhatsApp Cloud API (default) and Twilio WhatsApp API.

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  if (digits.length === 10) return `91${digits}`; // Default India country code if 10 digits
  return digits;
}

export function buildWhatsAppText(eventType, payload) {
  switch (eventType) {
    case 'room_allocation':
      return `🏠 *HavenStay Room Allocated*\nHi ${payload.residentName}, you are assigned *Room ${payload.roomNumber}* (${payload.roomType || 'AC'}), *Bed ${payload.bedId}*.\nCheck-in: ${payload.checkInDate || 'Today'}. Show your QR pass in My Stay at the gate!`;

    case 'ticket_created':
      return `🛠️ *New Maintenance Ticket (${payload.ticketId})*\nResident: ${payload.residentName} (${payload.room})\nCategory: ${payload.category} | Priority: *${payload.priority}*\nIssue: ${payload.title}`;

    case 'ticket_updated':
      return `✅ *Ticket ${payload.ticketId} Update*\nHi ${payload.residentName || 'Resident'}, your request "${payload.title}" is now *${payload.status}*.\n${payload.notes ? `Note: ${payload.notes}` : ''}`;

    case 'rent_reminder':
      return `💳 *HavenStay Rent Reminder*\nHi ${payload.residentName}, your fee of *${payload.amount}* for Room ${payload.roomNumber} (Bed ${payload.bedId}) is due on *${payload.dueDate}*. Pay via UPI in My Stay.`;

    case 'broadcast':
    default:
      return `📢 *HavenStay ${payload.category || 'Notice'}: ${payload.title}*\n${payload.message}`;
  }
}

async function sendViaMetaCloudAPI(toPhone, textBody) {
  const token = (process.env.META_WHATSAPP_TOKEN || '').trim();
  const phoneNumberId = (process.env.META_PHONE_NUMBER_ID || '').trim();

  if (!token || !phoneNumberId) {
    throw new Error(
      'Meta WhatsApp credentials missing. Set META_WHATSAPP_TOKEN and META_PHONE_NUMBER_ID in server/.env'
    );
  }

  const cleanTo = normalizePhone(toPhone);
  const url = `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: cleanTo,
      type: 'text',
      text: { preview_url: false, body: textBody },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.error?.message || `Meta WhatsApp API error (${res.status})`
    );
  }

  return {
    provider: 'meta',
    messageId: data?.messages?.[0]?.id || 'meta-sent',
    recipient: cleanTo,
  };
}

async function sendViaTwilioAPI(toPhone, textBody) {
  const sid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const auth = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const from = (process.env.TWILIO_WHATSAPP_FROM || '').trim();

  if (!sid || !auth || !from) {
    throw new Error(
      'Twilio credentials missing. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_FROM in server/.env'
    );
  }

  const cleanTo = `whatsapp:+${normalizePhone(toPhone)}`;
  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

  const params = new URLSearchParams({
    From: from,
    To: cleanTo,
    Body: textBody,
  });

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${auth}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Twilio API error (${res.status})`);
  }

  return {
    provider: 'twilio',
    messageId: data?.sid || 'twilio-sent',
    recipient: cleanTo,
  };
}

export async function sendWhatsAppNotification({ to, eventType, payload }) {
  const provider = (process.env.WHATSAPP_PROVIDER || 'meta').toLowerCase();
  const textBody = buildWhatsAppText(eventType, payload);

  if (provider === 'twilio') {
    return sendViaTwilioAPI(to, textBody);
  }
  return sendViaMetaCloudAPI(to, textBody);
}
