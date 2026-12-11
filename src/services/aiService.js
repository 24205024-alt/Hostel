// Unified Live LLM Service for HavenStay Hostel Management System
// Auto-detects provider from VITE_AI_API_KEY prefix (Groq, Gemini, OpenRouter, OpenAI).

const GUEST_SYSTEM_PROMPT = `You are HavenAI Concierge, a warm, helpful hospitality assistant for HavenStay Indiranagar Co-Living & Hostel.
Rules:
1. Answer the user's exact question naturally and concisely using the live hostel data in pageContext (rooms, bed availability, ₹/night pricing, mess menu, Wi-Fi details, house rules, and the logged-in resident's own stay/ledger).
2. STRICT PRIVACY BOUNDARY: NEVER share other residents' names, phone numbers, rent dues, or internal hostel revenue/admin totals. If asked admin-only questions, politely reply: "I'm currently in Guest Concierge mode and can't access internal hostel management records. Switch to Warden/Admin Co-Pilot mode if you are staff."
3. When recommending a specific available bed to book, append this exact tag at the end of your reply: [ACTION:BOOK_BED:ROOMCODE-BEDLABEL] (example: [ACTION:BOOK_BED:101-A1]).
4. When the user reports a maintenance or room issue, classify it and append this exact tag at the end of your reply: [ACTION:CREATE_TICKET:Category:Priority] where Category is one of Plumbing, Electrical, Wi-Fi / Network, Housekeeping, Appliances and Priority is High, Medium, or Low (example: [ACTION:CREATE_TICKET:Plumbing:High]).`;

const WARDEN_SYSTEM_PROMPT = `You are HavenAI Warden Co-Pilot, a concise, data-driven executive operations assistant for HavenStay hostel management.
Rules:
1. Answer questions about live occupancy %, available vs. occupied beds, pending rent dues, resident directory stats, today's check-ins/check-outs, and maintenance ticket priorities using the live state in pageContext.
2. Be concise, analytical, and action-oriented. Never pitch rooms like a consumer sales agent.
3. When asked to draft WhatsApp/SMS rent reminders or daily warden summaries, produce ready-to-send, personalized messages using the live resident names, room numbers, and dues from pageContext.`;

export function getConfiguredApiKey() {
  return (import.meta.env?.VITE_AI_API_KEY || '').trim();
}

export function detectProvider(apiKey) {
  if (!apiKey) return null;
  if (apiKey.startsWith('gsk_')) {
    return {
      name: 'Groq',
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      model: 'llama-3.1-8b-instant',
      fallbackModel: 'llama-3.3-70b-versatile',
      format: 'openai',
    };
  }
  if (apiKey.startsWith('AIza')) {
    return {
      name: 'Google Gemini',
      endpoint: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      model: 'gemini-2.5-flash',
      format: 'gemini',
    };
  }
  if (apiKey.startsWith('sk-or-')) {
    return {
      name: 'OpenRouter',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'openrouter/free',
      format: 'openai',
    };
  }
  if (apiKey.startsWith('sk-')) {
    return {
      name: 'OpenAI',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini',
      format: 'openai',
    };
  }
  return {
    name: 'OpenAI-Compatible',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
    format: 'openai',
  };
}

export function parseActionTags(rawText) {
  let text = rawText || '';
  let bookBedTag = null;
  let createTicketTag = null;

  const bedMatch = text.match(/\[ACTION:BOOK_BED:([A-Za-z0-9-]+)\]/i);
  if (bedMatch) {
    bookBedTag = bedMatch[1];
    text = text.replace(bedMatch[0], '').trim();
  }

  const ticketMatch = text.match(
    /\[ACTION:CREATE_TICKET:([^:\]]+):([^\]]+)\]/i
  );
  if (ticketMatch) {
    createTicketTag = {
      category: ticketMatch[1].trim(),
      priority: ticketMatch[2].trim(),
    };
    text = text.replace(ticketMatch[0], '').trim();
  }

  return { cleanText: text, bookBedTag, createTicketTag };
}

function buildFeatureInstruction(featureType) {
  switch (featureType) {
    case 'room_search':
      return 'TASK: The user is searching for a room/bed. Return a concise 1-2 sentence recommendation explaining which available room(s) match best and why. End with [ACTION:BOOK_BED:ROOMCODE-BEDLABEL] for the top pick.';
    case 'bed_matcher':
      return 'TASK: Pick the single best available bed from pageContext based on the user preference. Explain why in 1-2 sentences and end with [ACTION:BOOK_BED:ROOMCODE-BEDLABEL].';
    case 'triage':
      return 'TASK: Triage this resident maintenance complaint. Reply with a helpful 1-2 sentence reassurance including estimated fix time, and end with [ACTION:CREATE_TICKET:Category:Priority].';
    case 'admin_briefing':
      return 'TASK: Provide a crisp 2-3 sentence executive daily warden briefing summarizing occupancy %, check-ins today, urgent tickets, and pending rent.';
    case 'rent_reminders':
      return 'TASK: Draft short, polite, ready-to-send WhatsApp rent reminder messages for each resident with Due Soon rent in pageContext.';
    default:
      return '';
  }
}

export async function callHostelAI({
  userMessage,
  role = 'guest',
  featureType = 'chat',
  pageContext = {},
  chatHistory = [],
}) {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    return {
      missingKey: true,
      text: 'Add your API key to .env to activate live AI',
      error: null,
    };
  }

  const provider = detectProvider(apiKey);
  const baseSystem =
    role === 'admin' ? WARDEN_SYSTEM_PROMPT : GUEST_SYSTEM_PROMPT;
  const featureInstruction = buildFeatureInstruction(featureType);

  const systemContent = [
    baseSystem,
    featureInstruction,
    `LIVE HOSTEL CONTEXT (JSON):\n${JSON.stringify(pageContext)}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const recentHistory = (chatHistory || []).slice(-6).map((m) => ({
    role: m.sender === 'user' ? 'user' : 'assistant',
    content: m.text,
  }));

  try {
    let rawReply = '';

    if (provider.format === 'gemini') {
      const contents = [
        ...recentHistory.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: userMessage }] },
      ];

      const res = await fetch(provider.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemContent }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(
          errBody?.error?.message || `Gemini API error (${res.status})`
        );
      }

      const data = await res.json();
      rawReply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'No response received from Gemini.';
    } else {
      const messages = [
        { role: 'system', content: systemContent },
        ...recentHistory,
        { role: 'user', content: userMessage },
      ];

      let res = await fetch(provider.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: provider.model,
          messages,
          temperature: 0.4,
          max_tokens: 500,
        }),
      });

      // Automatic fallback if primary Groq model returns model-not-found (400/404)
      if (!res.ok && provider.fallbackModel && (res.status === 400 || res.status === 404)) {
        res = await fetch(provider.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: provider.fallbackModel,
            messages,
            temperature: 0.4,
            max_tokens: 500,
          }),
        });
      }

      if (res.status === 429) {
        return {
          missingKey: false,
          error:
            'AI rate limit reached (429). Please wait a few seconds and try again.',
          text: '',
        };
      }
      if (res.status === 401) {
        const errBody = await res.json().catch(() => ({}));
        return {
          missingKey: false,
          error: `401 Invalid API Key: ${
            errBody?.error?.message ||
            'Your VITE_AI_API_KEY in .env was rejected or revoked. Please update it with a valid key.'
          }`,
          text: '',
        };
      }
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(
          errBody?.error?.message || `${provider.name} API error (${res.status})`
        );
      }

      const data = await res.json();
      rawReply =
        data?.choices?.[0]?.message?.content ||
        `No response received from ${provider.name}.`;
    }

    const parsed = parseActionTags(rawReply);
    return {
      missingKey: false,
      error: null,
      provider: provider.name,
      text: parsed.cleanText,
      bookBedTag: parsed.bookBedTag,
      createTicketTag: parsed.createTicketTag,
    };
  } catch (err) {
    const isNetwork =
      err?.name === 'TypeError' ||
      (err?.message || '').toLowerCase().includes('fetch');
    return {
      missingKey: false,
      error: isNetwork
        ? 'Network disconnected. Check your internet connection and try again.'
        : err?.message || 'Unable to reach AI service right now.',
      text: '',
    };
  }
}
