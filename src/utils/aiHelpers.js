// Role-based System Prompts & Smart Intent-Aware Response Engine.
// Ready for live LLM backend integration (POST /api/chat).

export const GUEST_SYSTEM_PROMPT = `You are HavenAI Concierge, a warm, helpful hospitality assistant for HavenStay Co-Living & Hostel.
Your scope:
- Help guests/residents find and book available rooms or bunks based on preferences (AC/Non-AC, Female-Only, Quiet Study, Budget).
- Share today's mess/cafe menu, meal timings, Wi-Fi details, and house rules.
- Triage and log maintenance requests (Category, Priority, Estimated Fix Time).
- Show ONLY the logged-in resident's own rent/fee status when asked.
Strict boundary:
- NEVER expose private admin operations, other residents' names/rent dues, total hostel revenue, or internal warden logs.`;

export const WARDEN_SYSTEM_PROMPT = `You are HavenAI Warden Co-Pilot, a concise, data-driven executive operations assistant for HavenStay hostel management.
Your scope:
- Summarize live room-by-room occupancy, total beds filled, and today's scheduled check-ins/check-outs.
- Audit pending/overdue rent dues and draft polite, copyable WhatsApp & Email payment reminders.
- Prioritize and categorize open maintenance & housekeeping tickets (High / Medium / Low + ETA).
Strict boundary:
- Be concise, analytical, and action-oriented. Never pitch rooms like a consumer sales agent.`;

// TODO: Connect LLM API endpoint here (POST /api/ai/room-search)
export function parseNaturalLanguageRoomQuery(query) {
  const q = (query || '').toLowerCase();
  const parsed = {
    roomType: 'All',
    acFilter: 'All',
    maxPriceInr: 2000,
    vibe: 'All',
    summary: '',
  };

  if (q.includes('female') || q.includes('women') || q.includes('girl')) {
    parsed.roomType = 'Female-Only Dorm';
  } else if (q.includes('private') || q.includes('studio') || q.includes('solo')) {
    parsed.roomType = 'Private Room';
  } else if (q.includes('4-bed') || q.includes('4 bed') || q.includes('deluxe')) {
    parsed.roomType = '4-Bed Dorm';
  } else if (q.includes('6-bed') || q.includes('6 bed') || q.includes('budget')) {
    parsed.roomType = '6-Bed Dorm';
  }

  if (q.includes('non-ac') || q.includes('non ac') || q.includes('fan')) {
    parsed.acFilter = 'Non-AC';
  } else if (q.includes('ac') || q.includes('air')) {
    parsed.acFilter = 'AC';
  }

  if (q.includes('quiet') || q.includes('study') || q.includes('work')) {
    parsed.vibe = 'Quiet Study';
  } else if (q.includes('social') || q.includes('friends') || q.includes('community')) {
    parsed.vibe = 'Social';
  } else if (q.includes('night') || q.includes('late')) {
    parsed.vibe = 'Night Owl';
  } else if (q.includes('cheap') || q.includes('budget') || q.includes('under')) {
    parsed.vibe = 'Budget-First';
  }

  const numMatch = q.replace(/,/g, '').match(/(\d{3,5})/);
  if (numMatch) {
    const val = Number(numMatch[1]);
    if (val >= 5000) {
      parsed.maxPriceInr = Math.min(2000, Math.max(500, Math.round(val / 13)));
    } else if (val >= 400 && val <= 2500) {
      parsed.maxPriceInr = val;
    }
  }

  const parts = [];
  if (parsed.vibe !== 'All') parts.push(`${parsed.vibe} vibe`);
  if (parsed.acFilter !== 'All') parts.push(parsed.acFilter);
  if (parsed.roomType !== 'All') parts.push(parsed.roomType);
  if (parsed.maxPriceInr < 2000) parts.push(`≤ ₹${parsed.maxPriceInr}/night`);

  parsed.summary =
    parts.length > 0
      ? `AI matched: ${parts.join(' · ')}`
      : 'AI matched top available rooms';

  return parsed;
}

// TODO: Connect LLM API endpoint here (POST /api/ai/room-matcher)
export function scoreRoomsForVibe(rooms, vibe) {
  if (!vibe || vibe === 'All') return new Map();

  const scores = new Map();
  rooms.forEach((room) => {
    let score = 70;
    let reason = 'Great overall balance of comfort and value.';

    if (vibe === 'Quiet Study') {
      if (room.type === 'Private Room') {
        score = 98;
        reason = '98% Match · Ergonomic desk, private quiet zone & zero hallway noise';
      } else if (room.type === '4-Bed Dorm') {
        score = 94;
        reason = '94% Match · Low-density 4-bunk layout with study desk & privacy curtains';
      } else if (room.type === 'Female-Only Dorm') {
        score = 91;
        reason = '91% Match · Calm wing with 11 PM quiet hours';
      }
    } else if (vibe === 'Night Owl') {
      if (room.code === '208' || room.code === '401') {
        score = 95;
        reason = '95% Match · Steps from the 24/7 Rooftop Lounge & espresso bar';
      } else if (room.ac) {
        score = 88;
        reason = '88% Match · Blackout privacy curtains for late morning sleep';
      }
    } else if (vibe === 'Social') {
      if (room.type === '6-Bed Dorm' && room.ac) {
        score = 97;
        reason = '97% Match · Balcony social dorm popular with travelers & interns';
      } else if (room.type === '6-Bed Dorm') {
        score = 90;
        reason = '90% Match · Lively courtyard-facing community dorm';
      }
    } else if (vibe === 'Budget-First') {
      if (room.pricePerNight <= 599) {
        score = 96;
        reason = `96% Match · Lowest nightly rate (₹${room.pricePerNight}/nt) with all meals & Wi-Fi`;
      } else if (room.pricePerNight <= 799) {
        score = 86;
        reason = '86% Match · Strong value with AC & en-suite access';
      }
    }

    scores.set(room.id, { score, reason, isTopPick: score >= 93 });
  });

  return scores;
}

// TODO: Connect LLM API endpoint here (POST /api/ai/triage-ticket)
export function analyzeMaintenanceIssue(text) {
  const t = (text || '').toLowerCase();
  if (!t.trim()) return null;

  let category = 'General Maintenance';
  let priority = 'Medium';
  let estimatedFix = '~4 hrs';
  let assignee = 'Facility Team';

  if (
    t.includes('water') ||
    t.includes('heater') ||
    t.includes('geyser') ||
    t.includes('leak') ||
    t.includes('pipe') ||
    t.includes('bathroom') ||
    t.includes('tap') ||
    t.includes('flush')
  ) {
    category = 'Plumbing';
    priority = t.includes('leak') || t.includes('heater') || t.includes('geyser') ? 'High' : 'Medium';
    estimatedFix = priority === 'High' ? '~2 hrs' : '~4 hrs';
    assignee = 'On-Call Plumber (Ramesh)';
  } else if (
    t.includes('wifi') ||
    t.includes('wi-fi') ||
    t.includes('internet') ||
    t.includes('router') ||
    t.includes('slow')
  ) {
    category = 'Wi-Fi / Network';
    priority = 'High';
    estimatedFix = '~45 mins';
    assignee = 'IT Mesh Support';
  } else if (
    t.includes('light') ||
    t.includes('lamp') ||
    t.includes('socket') ||
    t.includes('fan') ||
    t.includes('ac') ||
    t.includes('power') ||
    t.includes('switch')
  ) {
    category = t.includes('ac') ? 'Appliances' : 'Electrical';
    priority = t.includes('spark') || t.includes('power') ? 'High' : 'Medium';
    estimatedFix = '~3 hrs';
    assignee = 'Floor Electrician';
  } else if (
    t.includes('clean') ||
    t.includes('linen') ||
    t.includes('bedsheet') ||
    t.includes('towel') ||
    t.includes('hanger') ||
    t.includes('dust')
  ) {
    category = 'Housekeeping';
    priority = 'Low';
    estimatedFix = '~90 mins';
    assignee = 'Housekeeping Squad';
  }

  return {
    category,
    priority,
    estimatedFix,
    assignee,
  };
}

// TODO: Connect LLM API endpoint here (POST /api/ai/draft-reminders)
export function generateRentReminders(residents, pendingAmountInr) {
  const dueResidents = residents.filter(
    (r) => r.rentStatus === 'Due Soon' && r.status !== 'Checked Out'
  );

  return dueResidents.map((r) => ({
    residentId: r.id,
    name: r.name,
    room: r.room,
    bed: r.bed,
    phone: r.phone,
    email: r.email,
    whatsappDraft: `Hi ${r.name.split(' ')[0]}! Friendly reminder from HavenStay Indiranagar — your upcoming rent invoice for Room ${r.room} (Bed ${r.bed}) is due shortly. Pay in 10 seconds via your Resident Portal (/my-stay) with zero UPI fees. Need help? Just reply here!`,
    emailSubject: `HavenStay Rent Reminder · Room ${r.room} (Bed ${r.bed})`,
    emailBody: `Hello ${r.name},\n\nThis is a quick reminder that your monthly co-living fee is due soon (Total property pending balance: ₹${pendingAmountInr.toLocaleString('en-IN')}). Please open My Stay -> Fee Ledger to complete payment via UPI or card and download your instant GST receipt.\n\nWarmly,\nMeenakshi K. · HavenStay Warden Desk`,
  }));
}

function hasAnyKeyword(text, keywords) {
  return keywords.some((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
  });
}

/**
 * Smart Intent-Aware & Role-Based AI Response Engine.
 * Strictly separates Guest/Resident Concierge from Warden/Admin Co-Pilot.
 *
 * TODO: Connect LLM API endpoint here (POST /api/chat)
 * Send: { systemPrompt: activeRole === 'admin' ? WARDEN_SYSTEM_PROMPT : GUEST_SYSTEM_PROMPT, messages: conversationHistory }
 */
export function generateRoleBasedReply(userMessage, activeRole, context) {
  const {
    rooms = [],
    residents = [],
    tickets = [],
    ledger = [],
    residentStay = {},
    messMenu = { highlights: [] },
    submitTicket,
    formatPrice = (n) => `₹${n}`,
  } = context || {};

  const q = (userMessage || '').toLowerCase().trim();

  // Compute live operational stats safely
  const allBeds = rooms.flatMap((r) => r.beds);
  const occupiedBeds = allBeds.filter((b) => b.status === 'occupied').length;
  const occupancyPct = Math.round(
    (occupiedBeds / Math.max(1, allBeds.length)) * 100
  );
  const checkInsToday = residents.filter(
    (r) => r.status === 'Check-In Today'
  );
  const dueResidents = residents.filter(
    (r) => r.rentStatus === 'Due Soon' && r.status !== 'Checked Out'
  );
  const openTickets = tickets.filter((t) => t.status !== 'Resolved');
  const highTickets = openTickets.filter((t) => t.priority === 'High');

  // ============================================================================
  // ROLE B: WARDEN / ADMIN CO-PILOT (activeRole === 'admin')
  // ============================================================================
  if (activeRole === 'admin') {
    // 1. About the Project / AI Integration (Warden perspective)
    if (
      hasAnyKeyword(q, ['project', 'ai', 'llm', 'integrate', 'integration', 'how does this', 'about this', 'about the app', 'why use']) &&
      !hasAnyKeyword(q, ['water', 'heater', 'rent', 'occupancy', 'ticket', 'complaint', 'reminder'])
    ) {
      return {
        text: 'HavenAI Warden Co-Pilot is engineered to cut manual hostel admin overhead by automating 4 workflows: (1) Real-time occupancy & daily check-in briefings, (2) Automatic complaint triage (Category + High/Med/Low priority), (3) One-click WhatsApp/Email rent reminder drafting, and (4) KYC document auto-verification on check-in.',
        actionCard: {
          type: 'admin-nav',
          title: 'Warden AI Command Center',
          subtitle: `${occupancyPct}% occupied · ${openTickets.length} active tickets`,
          cta: 'Open Admin Console',
        },
      };
    }

    // 2. Rent Reminders / Overdue Dues / WhatsApp Drafts
    if (
      hasAnyKeyword(q, [
        'reminder',
        'whatsapp',
        'overdue',
        'pending rent',
        'rent',
        'due',
        'fee',
        'payment',
      ])
    ) {
      const pendingInr = Math.max(
        ledger
          .filter((l) => l.status !== 'Paid')
          .reduce((sum, l) => sum + l.amount, 0),
        dueResidents.length * 12500
      );
      const reminders = generateRentReminders(residents, pendingInr);
      const namesList =
        dueResidents.length > 0
          ? dueResidents
              .map((r) => `${r.name} (Rm ${r.room} · Bed ${r.bed})`)
              .join(', ')
          : 'None — all active residents are paid';

      const sampleDraft =
        reminders[0]?.whatsappDraft ||
        'All active resident invoices are currently settled.';

      return {
        text: `Rent Audit: ${dueResidents.length} active resident(s) have dues pending (~${formatPrice(
          pendingInr
        )}): ${namesList}. Here is a ready-to-send WhatsApp draft:`,
        actionCard: {
          type: 'whatsapp-draft',
          title: `WhatsApp Draft · ${dueResidents.length} Due Resident(s)`,
          subtitle: reminders[0]
            ? `To: ${reminders[0].name} (${reminders[0].phone})`
            : 'No overdue dues found',
          copyText: sampleDraft,
          cta: 'Open All Reminders in Admin',
        },
      };
    }

    // 3. Maintenance / Complaints / High-Priority Queue
    if (
      hasAnyKeyword(q, [
        'complaint',
        'ticket',
        'maintenance',
        'high-priority',
        'high priority',
        'urgent',
        'water',
        'heater',
        'wifi',
        'broken',
        'repair',
        'clean',
      ])
    ) {
      const medCount = openTickets.filter((t) => t.priority === 'Medium').length;
      const lowCount = openTickets.filter((t) => t.priority === 'Low').length;
      const topList =
        highTickets.length > 0
          ? highTickets.map((t) => `${t.id}: ${t.title} (${t.room})`).join('; ')
          : openTickets
              .slice(0, 2)
              .map((t) => `${t.id}: ${t.title} (${t.priority})`)
              .join('; ');

      return {
        text: `Maintenance Queue: ${openTickets.length} open ticket(s) — ${highTickets.length} High, ${medCount} Medium, ${lowCount} Low. Priority items: ${
          topList || 'Queue is clear!'
        }.`,
        actionCard: {
          type: 'admin-nav',
          title: `${highTickets.length} High-Priority Ticket(s)`,
          subtitle:
            highTickets[0]?.title ||
            `${openTickets.length} total open in housekeeping queue`,
          cta: 'Resolve in Admin Queue',
        },
      };
    }

    // 4. Occupancy / Check-in Summary / Room-by-Room Breakdown
    if (
      hasAnyKeyword(q, [
        'occupancy',
        'summary',
        'report',
        'check-in',
        'checkin',
        'check-out',
        'resident',
        'bed',
        'room',
        'available',
        'ac',
        'price',
        'book',
      ])
    ) {
      const roomBreakdown = rooms
        .map((r) => {
          const open = r.beds.filter((b) => b.status === 'available').length;
          return `Rm ${r.code} (${r.beds.length - open}/${r.beds.length})`;
        })
        .join(' · ');

      const checkInNames =
        checkInsToday.length > 0
          ? checkInsToday.map((r) => `${r.name} (Rm ${r.room})`).join(', ')
          : 'None remaining';

      return {
        text: `Operations Summary: ${occupancyPct}% occupancy (${occupiedBeds}/${allBeds.length} beds filled). Room breakdown: ${roomBreakdown}. Today's check-ins (${checkInsToday.length}): ${checkInNames}.`,
        actionCard: {
          type: 'admin-nav',
          title: `Live Occupancy: ${occupancyPct}% (${occupiedBeds}/${allBeds.length})`,
          subtitle: `${checkInsToday.length} check-in(s) today · ${dueResidents.length} rent due`,
          cta: 'Open Warden Roster',
        },
      };
    }

    // 5. Mess / Food (Admin operational view)
    if (hasAnyKeyword(q, ['mess', 'food', 'menu', 'breakfast', 'lunch', 'dinner'])) {
      const mealsSummary = messMenu.highlights
        .map((m) => `${m.meal} (${m.time}): ${m.items}`)
        .join(' | ');
      return {
        text: `Kitchen Operations Today: ${mealsSummary}. Kitchen status: Active, 100% pure-veg counter open.`,
      };
    }

    // 6. General / Unrecognized in Admin Mode
    return {
      text: `Got it ("${userMessage.slice(
        0,
        45
      )}"). In Warden Co-Pilot mode, I focus on hostel operations. I can immediately help you with: (1) Live occupancy & check-in summary, (2) Auditing overdue rent & drafting WhatsApp reminders, or (3) Listing & prioritizing maintenance complaints.`,
    };
  }

  // ============================================================================
  // ROLE A: GUEST / RESIDENT CONCIERGE (activeRole === 'guest')
  // ============================================================================

  // 0. Strict Privacy & Role Boundary Check for Admin-Only Requests
  if (
    hasAnyKeyword(q, [
      'other resident',
      'all resident',
      'total revenue',
      'hostel revenue',
      'warden log',
      'overdue resident',
      'which residents',
      'draft whatsapp',
      'occupancy report',
      'pending rent dues',
      'admin report',
      'staff log',
    ])
  ) {
    return {
      text: "I'm currently in Guest Concierge mode and can't access internal hostel management records. Switch to Warden/Admin Co-Pilot mode if you are staff.",
    };
  }

  // 1. Maintenance / Issue Triage (Check before Wi-Fi/Room keywords if it's an issue report)
  if (
    hasAnyKeyword(q, [
      'water',
      'heater',
      'geyser',
      'leak',
      'broken',
      'not working',
      "isn't working",
      'repair',
      'clean',
      'complaint',
      'ticket',
      'flicker',
      'slow wifi',
    ])
  ) {
    const triage = analyzeMaintenanceIssue(userMessage) || {
      category: 'General Maintenance',
      priority: 'Medium',
      estimatedFix: '~3 hrs',
      assignee: 'Facility Team',
    };
    const created = submitTicket
      ? submitTicket({
          title: userMessage.slice(0, 72),
          category: triage.category,
          priority: triage.priority,
          estimatedFix: triage.estimatedFix,
          notes: `AI classified for ${triage.assignee} via HavenAI Guest Concierge.`,
        })
      : { id: 'TKT-901' };

    return {
      text: `I've automatically triaged and logged your issue under ${triage.category} (${triage.priority} priority) and assigned it to ${triage.assignee}. Estimated fix time: ${triage.estimatedFix}.`,
      actionCard: {
        type: 'ticket-created',
        ticketId: created.id,
        title: `${created.id} Created · ${triage.category}`,
        subtitle: `Priority: ${triage.priority} · ETA ${triage.estimatedFix}`,
        cta: 'Track Ticket in My Stay',
      },
    };
  }

  // 2. Mess / Food Menu
  if (hasAnyKeyword(q, ['mess', 'food', 'menu', 'breakfast', 'lunch', 'dinner', 'cafe', 'tea', 'chai'])) {
    const schedule = messMenu.highlights
      .map((m) => `• ${m.meal} (${m.time}): ${m.items}`)
      .join('\n');
    return {
      text: `Here is today's mess & cafe schedule:\n${schedule}`,
      actionCard: {
        type: 'mess-menu',
        title: "Today's Mess & Cafe Menu",
        subtitle: 'Fresh meals included · Tap below to rate today’s meal',
        cta: 'Open Meal Rating in My Stay',
      },
    };
  }

  // 3. About the Project / AI Integration
  if (
    hasAnyKeyword(q, ['project', 'ai', 'llm', 'integrate', 'integration', 'how does this', 'about this', 'about the app', 'why use']) &&
    !hasAnyKeyword(q, ['bed', 'bunk', 'room', 'book', 'price'])
  ) {
    return {
      text: 'HavenStay integrates AI across your entire stay: (1) Natural-language room & vibe matching on Home & Rooms, (2) Instant AI ID-card auto-fill during check-in on /book, (3) Smart maintenance triage that auto-assigns priority & ETA in /my-stay, and (4) Me — your 24/7 Concierge for rooms, mess menu, Wi-Fi & support.',
    };
  }

  // 4. Wi-Fi Credentials & House Rules
  if (hasAnyKeyword(q, ['wifi', 'wi-fi', 'password', 'ssid', 'internet'])) {
    return {
      text: `Your floor mesh Wi-Fi is ${residentStay.wifiSsid || 'HavenStay_5G_Pro'} (300 Mbps). Password: ${
        residentStay.wifiPass || 'Haven#Indira2026'
      }. You can also copy it in one click from your Digital Pass in My Stay.`,
    };
  }

  if (hasAnyKeyword(q, ['rule', 'visitor', 'curfew', 'quiet hour', 'timing', 'policy'])) {
    return {
      text: 'House Rules summary: Dorm zones observe quiet hours from 11:00 PM – 7:00 AM (the 24/7 Rooftop Lounge stays open for calls). Day visitors are welcome in common lounges 9:00 AM – 9:00 PM with front-desk ID check-in. Standard check-in is 1:00 PM and check-out is 11:00 AM.',
    };
  }

  // 5. Personal Fee Status Only (Guest Scope)
  if (hasAnyKeyword(q, ['rent', 'due', 'payment', 'fee', 'invoice', 'ledger'])) {
    const personalDue = ledger.filter((l) => l.status !== 'Paid');
    const summary =
      personalDue.length > 0
        ? `Your upcoming invoice ${personalDue[0].id} (${personalDue[0].month}) for ${formatPrice(
            personalDue[0].amount
          )} is marked "${personalDue[0].status}" (due ${personalDue[0].dueDate}).`
        : 'All your personal rent invoices are marked Paid!';
    return {
      text: `${summary} You can pay via zero-fee UPI or download GST receipts in My Stay.`,
      actionCard: {
        type: 'mess-menu',
        title: 'Your Personal Fee Ledger',
        subtitle: `${ledger.length} invoice(s) on your account`,
        cta: 'View Fee Ledger in My Stay',
      },
    };
  }

  // 6. Room / Bed Availability & Recommendations
  if (
    hasAnyKeyword(q, [
      'bed',
      'room',
      'book',
      'bunk',
      'ac',
      'available',
      'price',
      'dorm',
      'female',
      'private',
      'quiet',
      'study',
      'budget',
    ])
  ) {
    const parsed = parseNaturalLanguageRoomQuery(userMessage);
    const candidates = rooms.filter((r) => {
      if (parsed.roomType !== 'All' && r.type !== parsed.roomType) return false;
      if (parsed.acFilter === 'AC' && !r.ac) return false;
      if (parsed.acFilter === 'Non-AC' && r.ac) return false;
      if (r.pricePerNight > parsed.maxPriceInr) return false;
      return r.beds.some((b) => b.status === 'available');
    });

    const preferredRoom =
      candidates[0] ||
      rooms.find((r) => r.beds.some((b) => b.status === 'available')) ||
      rooms[0];
    const openBed =
      preferredRoom.beds.find((b) => b.status === 'available') ||
      preferredRoom.beds[0];

    return {
      text: `Best available match (${parsed.summary}): ${preferredRoom.name} (Room ${
        preferredRoom.code
      }, ${preferredRoom.ac ? 'AC' : 'Non-AC'}) — Bed ${openBed.label} (${
        openBed.tier
      }) is open at ${formatPrice(preferredRoom.pricePerNight)}/night.`,
      actionCard: {
        type: 'book-bed',
        room: preferredRoom,
        bed: openBed,
        title: `Reserve Bed ${preferredRoom.code}-${openBed.label}`,
        subtitle: `${preferredRoom.name} · ${formatPrice(
          preferredRoom.pricePerNight
        )}/night`,
        cta: `Book Bed ${openBed.label}`,
      },
    };
  }

  // 7. General / Unrecognized Guest Queries (Never blindly pitch a bed!)
  return {
    text: `Thanks for asking! While I didn't match a specific action from "${userMessage.slice(
      0,
      48
    )}", here are 3 things I can help you with right away in Guest Concierge mode:\n1. Find & reserve available AC/Non-AC or Female-Only bunks\n2. Check today's mess menu, Wi-Fi password & house rules\n3. Log a maintenance issue (auto-triaged to the right staff)`,
  };
}
