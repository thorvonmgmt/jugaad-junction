import { LedgerEvent, RoundHeadline, SecretObjective } from './types';

export const ROUND_HEADLINES: RoundHeadline[] = [
  {
    id: 'hl_festival',
    headline: 'Festival Sale Sweeps Bharat!',
    tag: 'Market Boom',
    description: 'Festive shoppers crowd bazaars and sweet shops across every region.',
    effectText: 'Markets & Tea/Food businesses earn +40% income this round.',
    effectCode: 'festival_sale',
  },
  {
    id: 'hl_monsoon',
    headline: 'Late Monsoon Rain Hits West Coast',
    tag: 'Weather Alert',
    description: 'Heavy coastal showers slow inland roads—while maritime ports sail smoothly.',
    effectText: 'West Coast road businesses earn 25% less rent; Ports unaffected!',
    effectCode: 'late_monsoon',
  },
  {
    id: 'hl_upi',
    headline: 'Brief UPI Outage Across Bazaars',
    tag: 'Tech Notice',
    description: 'Digital payments pause briefly; cash-in-hand and local trust rule the day.',
    effectText: 'Player-to-player buyout trades are paused for this round.',
    effectCode: 'upi_outage',
  },
  {
    id: 'hl_power',
    headline: 'Power Demand Spike in Growing Cities',
    tag: 'Energy Surge',
    description: 'Summer heat and festival lights push electricity demand to record highs.',
    effectText: 'Technology & Energy businesses earn +40% bonus income this round.',
    effectCode: 'power_spike',
  },
  {
    id: 'hl_highway',
    headline: 'New Highway Corridor Opens!',
    tag: 'Infrastructure',
    description: 'Fresh expressways and freight sidings slash route-building costs.',
    effectText: 'Connecting a new Trade Route costs ₹200 less this round.',
    effectCode: 'highway_expansion',
  },
  {
    id: 'hl_heritage',
    headline: 'Heritage Revival Draws Travellers',
    tag: 'Culture',
    description: 'Historic havelis, ghats, and craft guilds see a wave of visitors.',
    effectText: 'Heritage businesses earn +40% income and +1 Influence when landed on.',
    effectCode: 'heritage_revival',
  },
];

export const SECRET_OBJECTIVES: SecretObjective[] = [
  {
    id: 'obj_golden_quad',
    title: 'Golden Quadrilateral',
    description: 'Connect 3 or more Trade Routes across Bharat’s network.',
    rewardCash: 1500,
    rewardInfluence: 3,
    checkType: 'golden_quadrilateral',
  },
  {
    id: 'obj_silicon',
    title: 'Silicon Corridor',
    description: 'Own 2 or more Technology & Energy businesses.',
    rewardCash: 1200,
    rewardInfluence: 3,
    checkType: 'silicon_corridor',
  },
  {
    id: 'obj_sea_lanes',
    title: 'Sea Lanes',
    description: 'Own 2 or more Maritime Ports (Kochi, Chennai, or Paradip).',
    rewardCash: 1400,
    rewardInfluence: 3,
    checkType: 'sea_lanes',
  },
  {
    id: 'obj_textile',
    title: 'Textile Trail',
    description: 'Own 3 or more Textile & Handicraft businesses across regions.',
    rewardCash: 1400,
    rewardInfluence: 3,
    checkType: 'textile_trail',
  },
  {
    id: 'obj_heritage',
    title: 'Heritage Route',
    description: 'Own 2 or more Heritage & Culture locations.',
    rewardCash: 1200,
    rewardInfluence: 3,
    checkType: 'heritage_route',
  },
];

export const STORY_CROSSROADS_EVENTS: LedgerEvent[] = [
  {
    id: 'sc_weaver_coop',
    title: 'Co-op Loom Expansion',
    speaker: 'Chacha Iqbal',
    narrative:
      'Local weavers want to share a parcel wagon to reach Jaipur and Surat faster.',
    choices: [
      {
        id: 'back_coop',
        label: 'Sponsor the wagon (-₹400)',
        effectSummary: 'Pay ₹400, gain +2 City Influence & draw 1 Action Card.',
        cashDelta: -400,
        influenceDelta: 2,
        drawCard: true,
      },
      {
        id: 'advise_coop',
        label: 'Share route planning tips',
        effectSummary: 'Gain +₹300 consulting fee and +1 City Influence.',
        cashDelta: 300,
        influenceDelta: 1,
      },
    ],
  },
  {
    id: 'sc_port_dispatch',
    title: 'Spice Caravan at the Docks',
    speaker: 'Dadi Rukmini',
    narrative:
      'A coastal vessel arrives early with Malabar cardamom looking for an inland buyer.',
    choices: [
      {
        id: 'buy_lot',
        label: 'Broker the spice lot (+₹600)',
        effectSummary: 'Gain +₹600 trade profit.',
        cashDelta: 600,
      },
      {
        id: 'guild_share',
        label: 'Share with local markets',
        effectSummary: 'Gain +₹250, +2 City Influence, and draw 1 Action Card.',
        cashDelta: 250,
        influenceDelta: 2,
        drawCard: true,
      },
    ],
  },
  {
    id: 'sc_station_signal',
    title: 'Green Signal at Midnight',
    speaker: 'Stationmaster Joshi',
    narrative:
      'An extra freight slot opens on the overnight express across central Bharat.',
    choices: [
      {
        id: 'claim_slot',
        label: 'Book the express slot (+₹500)',
        effectSummary: 'Gain +₹500 rapid-delivery bonus.',
        cashDelta: 500,
      },
      {
        id: 'community_cargo',
        label: 'Reserve space for artisans',
        effectSummary: 'Gain +2 City Influence.',
        influenceDelta: 2,
      },
    ],
  },
];

export interface StoryChapterSummary {
  number: number;
  title: string;
  subtitle: string;
  status: 'playable' | 'upcoming';
  synopsis: string;
  keyCharacters: string[];
  newMechanics: string;
}

export const CAMPAIGN_CHAPTERS: StoryChapterSummary[] = [
  {
    number: 1,
    title: 'Connect Bharat',
    subtitle: 'अध्याय १ — भारत जोड़ो नेटवर्क',
    status: 'playable',
    synopsis:
      'Travel across Bharat’s 32-space commercial network—linking Surat looms, Kochi ports, Jaipur bazaars, Bengaluru tech studios, and Kolkata rail hubs.',
    keyCharacters: ['Meera', 'Aarav', 'Kavya', 'Kabir', 'Chacha Iqbal', 'Dadi Rukmini'],
    newMechanics: '1-Die Movement, Route Connections, Round Headlines, Secret Objectives.',
  },
];
