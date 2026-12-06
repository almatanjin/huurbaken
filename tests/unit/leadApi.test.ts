// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { POST } from '@/app/api/lead/route';
import { siteUrl } from '@/lib/site';

const lead = {
  propertyType: 'home', postcode: '1017 AB', houseNumber: '24', units: '1',
  rent: '2450', tenants: '3', leaseType: 'indefinite', rentType: 'free',
  condition: 'updating', notes: '', name: 'Jan de Vries', email: 'jan@example.nl',
  phone: '06 12345678', consent: true, locale: 'nl', company: ''
};
let ip = 0;
const post = (body: unknown) =>
  POST(new Request('http://localhost/api/lead', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${++ip}` },
    body: JSON.stringify(body)
  }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('lead API without an email provider', () => {
  it('on Vercel, accepts the lead and writes it to the logs instead of the read-only disk', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('VERCEL', '1');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const res = await post(lead);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(log).toHaveBeenCalledWith('[lead] received', expect.stringContaining('"postcode":"1017 AB"'));
  });

  it('elsewhere, appends the lead to the leads file', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'leads-'));
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('LEADS_FILE', path.join(dir, 'leads.ndjson'));
    const res = await post(lead);
    expect(res.status).toBe(200);
    expect(await readFile(path.join(dir, 'leads.ndjson'), 'utf8')).toContain('"name":"Jan de Vries"');
    await rm(dir, { recursive: true });
  });

  it('rejects an invalid lead', async () => {
    const res = await post({ ...lead, consent: false });
    expect(res.status).toBe(422);
  });
});

describe('site URL', () => {
  it('prefers NEXT_PUBLIC_SITE_URL', () => {
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: 'https://huurbaken.nl/', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' })).toBe('https://huurbaken.nl');
  });
  it('falls back to the Vercel production domain', () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'huurbaken-rose.vercel.app' })).toBe('https://huurbaken-rose.vercel.app');
  });
  it('uses localhost in local development', () => {
    expect(siteUrl({})).toBe('http://localhost:3000');
  });
});
