import { NextResponse } from 'next/server';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { leadSchema, type Lead } from '@/lib/lead';

export const runtime = 'nodejs';

// Simple in-memory rate limit: 5 requests per IP per 10 minutes (per server instance)
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000, LIMIT = 5;
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT;
}

async function deliver(lead: Lead) {
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.LEAD_NOTIFY_FROM ?? 'Huurbaken <onboarding@resend.dev>',
        to: process.env.LEAD_NOTIFY_TO,
        subject: `New lead: ${lead.postcode} ${lead.houseNumber} (${lead.propertyType})`,
        text: Object.entries(lead).map(([k, v]) => `${k}: ${v}`).join('\n')
      })
    });
    if (!res.ok) throw new Error(`Email provider answered ${res.status}`);
    return;
  }
  const entry = { ...lead, receivedAt: new Date().toISOString() };
  // Vercel's file system is read-only: without an email provider, keep the lead in the function logs
  if (process.env.VERCEL && !process.env.LEADS_FILE) {
    console.log('[lead] received', JSON.stringify(entry));
    return;
  }
  const file = path.resolve(process.env.LEADS_FILE ?? './data/leads.ndjson');
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, JSON.stringify(entry) + '\n', 'utf8');
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message]));
    return NextResponse.json({ ok: false, error: 'invalid', fields }, { status: 422 });
  }
  try {
    await deliver(parsed.data);
  } catch (err) {
    console.error('[lead] delivery failed', err);
    return NextResponse.json({ ok: false, error: 'delivery_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
