import React from 'react'; // eslint-disable-line @typescript-eslint/no-unused-vars

export const COLORS = {
  primary: '#ff6b00',
  secondary: '#0a0a0a',
  accent: '#ff9e00',
  ecoGreen: '#22c55e',
  airtel: '#ed1c24',
  mtn: '#ffcc00',
  zamtel: '#00a651',
};

export const MOBILE_NETWORKS = [
  { id: 'airtel', name: 'Airtel Zambia', prefixes: ['097', '077'], color: COLORS.airtel },
  { id: 'mtn', name: 'MTN Zambia', prefixes: ['096', '076'], color: COLORS.mtn },
  { id: 'zamtel', name: 'Zamtel', prefixes: ['095'], color: COLORS.zamtel },
];

export const ZAMBIAN_SCHOOLS = [
  'University of Zambia (UNZA)',
  'Copperbelt University (CBU)',
  'Mulungushi University',
  'Evelyn Hone College',
  'NIPA',
  'ZCAS University',
  'Cavendish University',
  'Lusaka Apex Medical University',
  'Kwame Nkrumah University',
  'Chalimbana University',
  'Mukuba University',
  'Rockview University',
  'Northrise University',
  'Rusangu University',
  'Information and Communications University (ICU)',
  'Paglory University',
  'Eden University',
  'City University of Zambia',
  'Victoria Falls University',
  'Zambia Open University',
  'Texila American University',
  'Gideon Robert University',
];

export const SUPPORT = {
  whatsappLocal: '0968547379',
  whatsappIntl: '260968547379',
  whatsappLink: (text = '') => `https://wa.me/260968547379?text=${encodeURIComponent(text)}`,
};
