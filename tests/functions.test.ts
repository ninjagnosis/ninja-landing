import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestPost as connect } from '../functions/api/connect';
import { onRequestPost as contact } from '../functions/api/contact';
import { onRequestPost as subscribe } from '../functions/api/subscribe';

const req = (body: unknown) => new Request('https://x.test/api', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
const call = (fn: any, body: unknown, env: Record<string, string> = {}) => fn({ request: req(body), env });
const good = { firstName: 'Sita', lastName: 'Sharma', email: 'sita@example.com', message: 'Hello', consent: true, website: '' };

afterEach(() => vi.unstubAllGlobals());

describe('POST /api/contact', () => {
  it('forwards a valid message to DCM with the tenant header', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', f);
    const res = await call(contact, good, { DCM_API_URL: 'https://dcm.test', DCM_TENANT_SLUG: 't', DCM_CATEGORY_SLUG: 'c' });
    expect(res.status).toBe(200);
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('https://dcm.test/api/public/dcm/c/contact');
    expect(init.headers['x-tenant-slug']).toBe('t');
    expect(JSON.parse(init.body)).toMatchObject({ full_name: 'Sita Sharma', email: 'sita@example.com', message: 'Hello' });
  });
  it('notes missing consent in the message', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', f);
    await call(contact, { ...good, consent: false });
    expect(JSON.parse(f.mock.calls[0][1].body).message).toContain('Consent not given');
  });
  it('drops honeypot hits without calling DCM', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    const res = await call(contact, { ...good, website: 'spam' });
    expect(res.status).toBe(200);
    expect(f).not.toHaveBeenCalled();
  });
  it('rejects invalid data and bad JSON', async () => {
    vi.stubGlobal('fetch', vi.fn());
    expect((await call(contact, { ...good, email: 'nope' })).status).toBe(400);
    expect((await call(contact, { ...good, firstName: '' })).status).toBe(400);
    expect((await call(contact, '{not json')).status).toBe(400);
  });
  it('returns 502 when DCM fails or is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('no', { status: 500 })));
    expect((await call(contact, good)).status).toBe(502);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    expect((await call(contact, good)).status).toBe(502);
  });
});

describe('POST /api/subscribe', () => {
  it('sends the subscription to DCM as a contact message', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', f);
    const res = await call(subscribe, { email: 'a@b.co' }, { DCM_API_URL: 'https://dcm.test', DCM_TENANT_SLUG: 't', DCM_CATEGORY_SLUG: 'c' });
    expect(res.status).toBe(200);
    expect(f.mock.calls[0][0]).toBe('https://dcm.test/api/public/dcm/c/contact');
    expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ email: 'a@b.co', full_name: 'Newsletter subscriber' });
  });
  it('returns 502 when DCM rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('no', { status: 500 })));
    expect((await call(subscribe, { email: 'a@b.co' })).status).toBe(502);
  });
  it('rejects a bad address', async () => {
    vi.stubGlobal('fetch', vi.fn());
    expect((await call(subscribe, { email: 'x' })).status).toBe(400);
  });
});

describe('POST /api/connect', () => {
  const application = { email: 'ram@example.com', fullName: 'Ram Adhikari', organisation: 'Everest IT', phone: '+977 9800000000', pan: '601234567', businessType: 'partnership', partners: '2', address: 'Ghorahi, Dang', area: 'Dang and Banke', sector: ['corporate', 'other'], sectorOther: 'Media', network: 'strong', years: '3-5', skills: ['hardware', 'other'], skillsOther: 'CCTV', soldBefore: 'yes', salesDetails: 'ERP to a bank', manpower: '8', supportStaff: '3', infra: 'yes', motivation: 'Target 20 sales', website: '' };
  it('forwards the application to DCM with every answer', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', f);
    expect((await call(connect, application)).status).toBe(200);
    const sent = JSON.parse(f.mock.calls[0][1].body);
    expect(sent).toMatchObject({ full_name: 'Ram Adhikari', email: 'ram@example.com', phone_number: '+977 9800000000' });
    for (const v of ['Everest IT', '601234567', 'Ghorahi, Dang', 'Dang and Banke', 'Corporate & Retail', 'Networking & Hardware Repair', 'CCTV', 'ERP to a bank', 'Target 20 sales']) expect(sent.message).toContain(v);
  });
  it('does not need a partner count for a single owner', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    expect((await call(connect, { ...application, businessType: 'single', partners: '' })).status).toBe(200);
  });
  it('rejects missing fields and unknown sectors', async () => {
    vi.stubGlobal('fetch', vi.fn());
    expect((await call(connect, { ...application, pan: '' })).status).toBe(400);
    expect((await call(connect, { ...application, businessType: 'x' })).status).toBe(400);
    expect((await call(connect, { ...application, partners: '' })).status).toBe(400);
    expect((await call(connect, { ...application, sector: ['x'] })).status).toBe(400);
    expect((await call(connect, 'null')).status).toBe(400);
  });
  it('returns 502 when DCM rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('no', { status: 500 })));
    expect((await call(connect, application)).status).toBe(502);
  });
});
