// The sectors an applicant can pick on /work-with-us. Read by the form and by
// functions/api/connect.ts, so the two cannot drift apart.
export const SECTORS = [
  { id: 'government', title: 'सरकारी तथा स्थानीय तह', note: 'पालिका, मन्त्रालय तथा सरकारी कार्यालयहरू' },
  { id: 'private', title: 'निजी व्यवसाय तथा कर्पोरेट', note: 'उद्योग, व्यापार, बैंक तथा वित्तीय संस्था' },
  { id: 'social', title: 'शिक्षा, स्वास्थ्य तथा NGO', note: 'विद्यालय, अस्पताल तथा गैर-सरकारी संस्था' },
  { id: 'it', title: 'IT, हार्डवेयर तथा नेटवर्किङ', note: 'सफ्टवेयर डिलर, CCTV तथा IoT सेवा' },
];
