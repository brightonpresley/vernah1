
import React from 'react';
import { Transaction } from './types';

export const COLORS = {
  primary: '#ff6b00',
  secondary: '#0a0a0a',
  accent: '#ff9e00',
  ecoGreen: '#22c55e',
  airtel: '#ed1c24',
  mtn: '#ffcc00',
  zamtel: '#00a651'
};

export const MOBILE_NETWORKS = [
  { id: 'airtel', name: 'Airtel Zambia', prefixes: ['097', '077'], color: COLORS.airtel },
  { id: 'mtn', name: 'MTN Zambia', prefixes: ['096', '076'], color: COLORS.mtn },
  { id: 'zamtel', name: 'Zamtel', prefixes: ['095'], color: COLORS.zamtel }
];

export const ZAMBIAN_SCHOOLS = [
  "University of Zambia (UNZA)",
  "Copperbelt University (CBU)",
  "Mulungushi University",
  "Evelyn Hone College",
  "NIPA",
  "ZCAS University",
  "Cavendish University",
  "Lusaka Apex Medical University",
  "Kwame Nkrumah University",
  "Chalimbana University",
  "Mukuba University",
  "Rockview University",
  "Northrise University",
  "Rusangu University",
  "Information and Communications University (ICU)",
  "Paglory University",
  "Eden University",
  "City University of Zambia",
  "Victoria Falls University",
  "Zambia Open University",
  "Texila American University",
  "Gideon Robert University"
];

export const MOCK_HOUSES = [
  {
    id: 'h1',
    name: 'The Oasis Crib',
    ownerId: 'owner1',
    price: 1500,
    location: 'Marshlands, Lusaka',
    schoolProximity: 'University of Zambia (UNZA)',
    amenities: ['Wi-Fi', 'Borehole', 'Security Guard', 'Study Room'],
    rules: ['No loud music after 10PM', 'No smoking'],
    occupancy: 4,
    maxOccupancy: 10,
    aura: 4.8,
    views: 1240,
    images: ['https://picsum.photos/seed/h1/800/600'],
    status: 'active',
    residents: ['root-001', 'u1', 'u2', 'u3'],
    approvedAgents: ['agent1', 'agent2']
  },
  {
    id: 'h2',
    name: 'CBU Elite Heights',
    ownerId: 'owner2',
    price: 1200,
    location: 'Riverside, Kitwe',
    schoolProximity: 'Copperbelt University (CBU)',
    amenities: ['Solar Power', 'Gym', 'Laundry'],
    rules: ['Visitors out by 8PM'],
    occupancy: 2,
    maxOccupancy: 8,
    aura: 4.2,
    views: 890,
    images: ['https://picsum.photos/seed/h2/800/600'],
    status: 'active',
    residents: ['u4', 'u5'],
    approvedAgents: ['agent1']
  }
];

export const MOCK_MARKETPLACE = [
  { id: 'm1', name: 'Hungry Lion Family Meal', price: 180, vendor: 'Hungry Lion', image: 'https://picsum.photos/seed/food1/400/300', category: 'food', auraRating: 4.5 },
  { id: 'm2', name: 'iPhone 13 Pro Case', price: 150, vendor: 'Gadget Hub', image: 'https://picsum.photos/seed/gadget1/400/300', category: 'gadget', auraRating: 4.9 },
  { id: 'm3', name: 'Intro to Economics Textbook', price: 300, vendor: 'Student Resale', image: 'https://picsum.photos/seed/book1/400/300', category: 'books', auraRating: 4.0 }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx1',
    userId: 'u1',
    type: 'debit',
    amount: 1500,
    description: 'Rent Payment: The Oasis Crib',
    status: 'completed',
    date: '2024-03-01'
  },
  {
    id: 'tx2',
    userId: 'u1',
    type: 'debit',
    amount: 180,
    description: 'Marketplace: Hungry Lion Drop',
    status: 'completed',
    date: '2024-03-05'
  },
  {
    id: 'tx3',
    userId: 'u1',
    type: 'credit',
    amount: 500,
    description: 'EcoCash Deposit',
    status: 'completed',
    date: '2024-03-10'
  }
];

export const SUPPORT = {
  whatsappLocal: '0968547379',
  whatsappIntl: '260968547379',
  whatsappLink: (text = '') => `https://wa.me/260968547379?text=${encodeURIComponent(text)}`
};
