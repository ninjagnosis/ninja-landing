// The choices on /work-with-us. Read by the form and by functions/api/connect.ts,
// so the two cannot drift apart. Mirrors the dealer application Google Form.
export const SECTORS = [
  { id: 'government', title: 'Municipalities & Government Offices' },
  { id: 'education', title: 'Educational Institutions (schools / colleges)' },
  { id: 'healthcare', title: 'Healthcare (hospitals / clinics)' },
  { id: 'hospitality', title: 'Hospitality (hotels / restaurants / tourism)' },
  { id: 'finance', title: 'Cooperatives & Finance' },
  { id: 'corporate', title: 'Corporate & Retail (private business)' },
];

export const NETWORK = [
  { id: 'strong', title: 'Very good contacts and prior working experience' },
  { id: 'moderate', title: 'Moderate contacts' },
  { id: 'new', title: 'Willing to expand into a new market' },
];

export const YEARS = [
  { id: 'lt1', title: 'Just starting / less than 1 year' },
  { id: '1-3', title: '1 to 3 years' },
  { id: '3-5', title: '3 to 5 years' },
  { id: '5+', title: 'More than 5 years' },
];

export const SKILLS = [
  { id: 'sales', title: 'B2B Sales & Marketing' },
  { id: 'bidding', title: 'Government Bidding & Proposal Writing' },
  { id: 'support', title: 'Software Training & Customer Support' },
  { id: 'hardware', title: 'Networking & Hardware Repair' },
  { id: 'digital', title: 'Digital Marketing' },
];

export const SOLD_BEFORE = [
  { id: 'yes', title: 'Yes' },
  { id: 'no', title: 'No' },
];

export const INFRA = [
  { id: 'yes', title: 'Yes' },
  { id: 'planning', title: 'No (I plan to arrange it)' },
];

export const BUSINESS_TYPE = [
  { id: 'single', title: 'Single (sole proprietorship)' },
  { id: 'partnership', title: 'Partnership' },
];
