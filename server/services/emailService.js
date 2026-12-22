import nodemailer from 'nodemailer';

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || '').trim();

  if (!user || !pass) {
    throw new Error(
      'Gmail SMTP credentials missing. Set GMAIL_USER and GMAIL_APP_PASSWORD in server/.env'
    );
  }

  cachedTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });

  return cachedTransporter;
}

function wrapHtmlTemplate({ title, badge, accentColor = '#0D9488', bodyHtml }) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#FAFAF9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border:1px solid #E7E5E4;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background:${accentColor};padding:22px 28px;color:#FFFFFF;">
              <span style="display:inline-block;background:rgba(255,255,255,0.2);padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;">
                ${badge}
              </span>
              <h1 style="margin:10px 0 0;font-size:20px;font-weight:800;">${title}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;font-size:14px;line-height:1.6;color:#334155;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#F5F5F4;padding:14px 28px;font-size:12px;color:#64748B;border-top:1px solid #E7E5E4;">
              HavenStay Indiranagar · Automated Hostel Notification System
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildEmailContent(eventType, payload) {
  switch (eventType) {
    case 'room_allocation':
      return {
        subject: `Room Allocated: Room ${payload.roomNumber} · Bed ${payload.bedId} | HavenStay`,
        html: wrapHtmlTemplate({
          badge: 'Room Allocation',
          title: `Welcome to Room ${payload.roomNumber}, ${payload.residentName}!`,
          bodyHtml: `
            <p>Your hostel bed allocation has been confirmed. Here are your stay details:</p>
            <table width="100%" cellpadding="8" cellspacing="0" style="background:#FAFAF9;border:1px solid #E7E5E4;border-radius:12px;margin:16px 0;font-size:13px;">
              <tr><td><strong>Room Number:</strong></td><td>Room ${payload.roomNumber} (${payload.roomType || 'AC'})</td></tr>
              <tr><td><strong>Assigned Bed:</strong></td><td>Bed ${payload.bedId}</td></tr>
              <tr><td><strong>Check-In Date:</strong></td><td>${payload.checkInDate || 'Today'}</td></tr>
            </table>
            <p>Show your Digital QR Pass in the <strong>My Stay</strong> portal at the main gate.</p>
          `,
        }),
      };

    case 'ticket_created':
      return {
        subject: `[New Ticket ${payload.ticketId}] ${payload.priority} Priority · ${payload.category}`,
        html: wrapHtmlTemplate({
          badge: 'Warden Alert · New Complaint',
          accentColor: '#4F46E5',
          title: `Maintenance Ticket ${payload.ticketId}`,
          bodyHtml: `
            <p>A resident has submitted a new maintenance request:</p>
            <ul style="padding-left:18px;margin:12px 0;">
              <li><strong>Resident:</strong> ${payload.residentName} (${payload.room})</li>
              <li><strong>Category:</strong> ${payload.category}</li>
              <li><strong>Priority:</strong> ${payload.priority}</li>
              <li><strong>Issue:</strong> ${payload.title}</li>
            </ul>
            <p>Open the <strong>Warden Command Center</strong> to assign staff.</p>
          `,
        }),
      };

    case 'ticket_updated':
      return {
        subject: `Ticket ${payload.ticketId} Updated: ${payload.status} | HavenStay`,
        html: wrapHtmlTemplate({
          badge: 'Maintenance Update',
          title: `Ticket ${payload.ticketId} is now "${payload.status}"`,
          bodyHtml: `
            <p>Hi ${payload.residentName || 'Resident'},</p>
            <p>Your maintenance request (<strong>${payload.title}</strong>) has been updated to <strong>${payload.status}</strong>.</p>
            ${
              payload.notes
                ? `<div style="background:#F0FDFA;border-left:4px solid #0D9488;padding:12px 14px;border-radius:8px;margin:14px 0;"><strong>Staff Note:</strong> ${payload.notes}</div>`
                : ''
            }
          `,
        }),
      };

    case 'rent_reminder':
      return {
        subject: `Rent Reminder: ${payload.amount} Due (${payload.dueDate}) | HavenStay`,
        html: wrapHtmlTemplate({
          badge: 'Fee & Rent Reminder',
          accentColor: '#D97706',
          title: `Upcoming Rent Due for Room ${payload.roomNumber}`,
          bodyHtml: `
            <p>Hi ${payload.residentName},</p>
            <p>This is a friendly reminder that your hostel fee of <strong>${payload.amount}</strong> for <strong>Room ${payload.roomNumber} (Bed ${payload.bedId})</strong> is due on <strong>${payload.dueDate}</strong>.</p>
            <p>You can pay via zero-fee UPI inside your <strong>My Stay → Fee Ledger</strong>.</p>
          `,
        }),
      };

    case 'broadcast':
    default:
      return {
        subject: `[Hostel Notice] ${payload.title || 'Important Announcement'} | HavenStay`,
        html: wrapHtmlTemplate({
          badge: payload.category || 'Hostel Broadcast',
          accentColor: payload.category === 'Emergency' ? '#E11D48' : '#0D9488',
          title: payload.title || 'Hostel Announcement',
          bodyHtml: `
            <p style="white-space:pre-line;">${payload.message}</p>
            <p style="margin-top:18px;font-size:12px;color:#64748B;">Sent by HavenStay Warden Desk</p>
          `,
        }),
      };
  }
}

export async function sendGmailNotification({ to, eventType, payload }) {
  const transporter = getTransporter();
  const { subject, html } = buildEmailContent(eventType, payload);

  const info = await transporter.sendMail({
    from: `"HavenStay Hostel" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });

  return {
    messageId: info.messageId,
    recipient: to,
    subject,
  };
}
