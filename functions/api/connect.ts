// Cloudflare Pages Function: POST /api/connect
// The dealer and partner application on /work-with-us. DCM has only name, email,
// phone and message, so the other answers are written into the message.
import { SECTORS } from '../../src/data/sectors';

interface Env {
  DCM_API_URL?: string;
  DCM_TENANT_SLUG?: string;
  DCM_CATEGORY_SLUG?: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let raw: Record<string, unknown>;
  try {
    raw = ((await request.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return json({ error: 'Invalid request' }, 400);
  }

  // Honeypot: report success so bots learn nothing.
  if (str(raw.website, 100)) return json({ success: true });

  const email = str(raw.email, 200);
  const fullName = str(raw.fullName, 100);
  const organisation = str(raw.organisation, 150);
  const phone = str(raw.phone, 20);
  const pan = str(raw.pan, 20);
  const address = str(raw.address, 200);
  const area = str(raw.area, 200);
  const sector = SECTORS.find((s) => s.id === raw.sector);
  if (!EMAIL.test(email) || !fullName || !organisation || !phone || !pan || !address || !area || !sector) {
    return json({ error: 'Invalid form data' }, 400);
  }

  const base = env.DCM_API_URL || 'https://ninjainfosys.app.eshasan.com';
  const tenant = env.DCM_TENANT_SLUG || 'ninjainfosys';
  const category = env.DCM_CATEGORY_SLUG || 'ninjainfosys';
  const message = [
    'Work with us application',
    '',
    `संस्था / व्यवसायको नाम: ${organisation}`,
    `व्यवसाय दर्ता / प्यान (PAN/VAT) नम्बर: ${pan}`,
    `स्थायी / कार्यालय ठेगाना: ${address}`,
    `कार्यक्षेत्र (प्रदेश वा जिल्लाहरू): ${area}`,
    `आबद्ध क्षेत्र: ${sector.title}`,
  ].join('\n');

  try {
    const res = await fetch(`${base}/api/public/dcm/${category}/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-tenant-slug': tenant },
      body: JSON.stringify({ full_name: fullName, email, phone_number: phone, message }),
    });
    if (!res.ok) return json({ error: 'Failed to submit the application.' }, 502);
    return json({ success: true });
  } catch {
    return json({ error: 'Failed to submit the application.' }, 502);
  }
};
