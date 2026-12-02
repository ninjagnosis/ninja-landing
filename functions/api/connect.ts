// Cloudflare Pages Function: POST /api/connect
// The dealer and partner application on /work-with-us. DCM has only name, email,
// phone and message, so the other answers are written into the message.
import { SECTORS, NETWORK, YEARS, SKILLS, SOLD_BEFORE, INFRA, BUSINESS_TYPE } from '../../src/data/sectors';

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
  const businessType = BUSINESS_TYPE.find((o) => o.id === raw.businessType);
  const partners = str(raw.partners, 2);
  const area = str(raw.area, 200);
  const pick = (list: { id: string; title: string }[], v: unknown) => list.find((o) => o.id === v);
  const sectorIds = Array.isArray(raw.sector) ? raw.sector : [];
  const sectorOther = str(raw.sectorOther, 100);
  const network = pick(NETWORK, raw.network);
  const years = pick(YEARS, raw.years);
  const soldBefore = pick(SOLD_BEFORE, raw.soldBefore);
  const infra = pick(INFRA, raw.infra);
  const skillsOther = str(raw.skillsOther, 100);
  const skillIds = Array.isArray(raw.skills) ? raw.skills : [];
  const skills = [...SKILLS.filter((s) => skillIds.includes(s.id)).map((s) => s.title), ...(skillIds.includes('other') && skillsOther ? [skillsOther] : [])];
  const salesDetails = str(raw.salesDetails, 1000);
  const manpower = str(raw.manpower, 6);
  const supportStaff = str(raw.supportStaff, 6);
  const motivation = str(raw.motivation, 1500);
  const sectorText = [
    ...SECTORS.filter((x) => sectorIds.includes(x.id)).map((x) => x.title),
    ...(sectorIds.includes('other') && sectorOther ? [sectorOther] : []),
  ].join(', ');
  const number = /^\d{1,6}$/;
  if (
    !EMAIL.test(email) || !fullName || !organisation || !phone || !pan || !address || !businessType || (businessType.id === 'partnership' && !/^([2-9]|[1-9]\d)$/.test(partners)) || !area ||
    !sectorText || !network || !years || !skills.length || !soldBefore || !infra ||
    !number.test(manpower) || !number.test(supportStaff) || !motivation
  ) {
    return json({ error: 'Invalid form data' }, 400);
  }

  const base = env.DCM_API_URL || 'https://ninjainfosys.app.eshasan.com';
  const tenant = env.DCM_TENANT_SLUG || 'ninjainfosys';
  const category = env.DCM_CATEGORY_SLUG || 'ninjainfosys';
  const message = [
    'Work with us application',
    '',
    '## 1. Personal and organisation details',
    `Organisation / business name: ${organisation}`,
    `Business registration / PAN / VAT number: ${pan}`,
    `Business type: ${businessType.title}`,
    ...(businessType.id === 'partnership' ? [`Number of partners: ${partners}`] : []),
    `Office address (province, district, municipality): ${address}`,
    '',
    '## 2. Working area and network',
    `Geographic area they can work in: ${area}`,
    `Main sector they work in: ${sectorText}`,
    `Contacts with decision-makers in target area: ${network.title}`,
    '',
    '## 3. Skills and experience',
    `Time running the business: ${years.title}`,
    `Main skills in the team: ${skills.join(', ')}`,
    `Has sold software or IT products before: ${soldBefore.title}`,
    `Products and organisations sold to: ${salesDetails || 'Not provided'}`,
    '',
    '## 4. Manpower, infrastructure and commitment',
    `Total skilled people: ${manpower}`,
    `People who can train and support customers: ${supportStaff}`,
    `Has own office, computers and infrastructure: ${infra.title}`,
    `Why they want a dealership and 6-month sales target: ${motivation}`,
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
