import { CharacterId, CharacterProfile } from './types';

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  meera: {
    id: 'meera',
    name: 'Meera Kulkarni',
    age: 22,
    origin: 'Surat & Banaras',
    title: 'Textile Designer & Weaver',
    ambition: 'Link regional handloom clusters into a nationwide Textile Trail.',
    abilityName: 'Loom of Heritage',
    abilityDescription:
      '15% discount when acquiring Textile & Heritage businesses, plus +₹200 bonus whenever you connect a route.',
    backstory:
      'Trained in both handloom weaving and modern design, Meera travels Bharat’s textile towns uniting independent artisan workshops.',
    accentColor: '#D9381E',
    badgeText: 'Textiles & Craft',
  },
  aarav: {
    id: 'aarav',
    name: 'Aarav Mehta',
    age: 24,
    origin: 'Ahmedabad',
    title: 'Railway & Freight Planner',
    ambition: 'Connect ports and railway stations across Bharat’s Golden Quadrilateral.',
    abilityName: 'Express Corridor',
    abilityDescription:
      'Connects trade routes for ₹150 less, and earns +20% income on Railway & Transport businesses.',
    backstory:
      'Aarav grew up beside Ahmedabad’s freight sidings, dreaming of fast, reliable corridors for small-town goods.',
    accentColor: '#0E6BA8',
    badgeText: 'Railways & Routes',
  },
  kavya: {
    id: 'kavya',
    name: 'Kavya Nair',
    age: 21,
    origin: 'Kochi',
    title: 'Maritime & Civic Strategist',
    ambition: 'Revive India’s coastal ports and community-backed heritage markets.',
    abilityName: 'Harbour Network',
    abilityDescription:
      'Gains +₹250 whenever any player lands on a Junction, and +₹250 extra on Port-to-Railway trade bonuses.',
    backstory:
      'Raised in Kochi’s spice-trading harbour, Kavya knows how coastal ports and inland rails multiply shared prosperity.',
    accentColor: '#0E7C5B',
    badgeText: 'Ports & Commons',
  },
  kabir: {
    id: 'kabir',
    name: 'Kabir Singhania',
    age: 23,
    origin: 'Jaipur & Delhi',
    title: 'Bazaar Trader & Connector',
    ambition: 'Turn regional markets and tech hubs into an unstoppable commercial web.',
    abilityName: 'Jugaad Instinct',
    abilityDescription:
      'Starts with 1 extra Action Card and collects +₹200 bonus income on Markets, Tea & Food businesses.',
    backstory:
      'Quick-witted and energetic, Kabir thrives in bustling bazaars—always spotting the next smart connection.',
    accentColor: '#D96B27',
    badgeText: 'Markets & Deals',
  },
};

export const CHARACTER_LIST: CharacterProfile[] = Object.values(CHARACTERS);

export interface SupportingCharacter {
  name: string;
  role: string;
  district: string;
  quote: string;
  bio: string;
}

export const SUPPORTING_CHARACTERS: SupportingCharacter[] = [
  {
    name: 'Chacha Iqbal',
    role: 'Master Weaver, Surat & Banaras',
    district: 'Textile Trail',
    quote: 'When two looms share a rail line, the whole town weaves stronger.',
    bio: 'A veteran silk weaver who helps young entrepreneurs connect family workshops to national markets.',
  },
  {
    name: 'Dadi Rukmini',
    role: 'Malabar Spice Merchant',
    district: 'Kochi Harbour',
    quote: 'A port without a railway is like a ship without a rudder.',
    bio: 'Decades of maritime trade wisdom guide players toward smart Port-to-Rail connections.',
  },
  {
    name: 'Stationmaster Joshi',
    role: 'Freight Junction Coordinator',
    district: 'Bharat Junctions',
    quote: 'Every city has a story. Every connection has a value.',
    bio: 'Keeps the signals green across India’s commercial network.',
  },
];
