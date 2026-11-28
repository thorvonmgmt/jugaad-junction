import { ActionCard, CardEffectType } from './types';

interface CardTemplate {
  templateId: string;
  count: number;
  name: string;
  hindiTag: string;
  category: ActionCard['category'];
  effectType: CardEffectType;
  description: string;
  flavorText: string;
  financialConcept: string;
}

export const CARD_TEMPLATES: CardTemplate[] = [
  {
    templateId: 'chai_break',
    count: 3,
    name: 'Chai Break',
    hindiTag: 'चाय पर चर्चा',
    category: 'Economy',
    effectType: 'interrupt_rent',
    description: 'Take a quick chai break and collect ₹450 goodwill.',
    flavorText: '“Arre, sit for cutting chai first!”',
    financialConcept: 'Relationship capital.',
  },
  {
    templateId: 'jugaad',
    count: 3,
    name: 'Jugaad',
    hindiTag: 'जुगाड़',
    category: 'Movement',
    effectType: 'jugaad_choice',
    description: 'Clever workaround! Choose +₹550 cash OR move +2 spaces.',
    flavorText: 'Nayapur merchants always find a way.',
    financialConcept: 'Resourceful problem-solving.',
  },
  {
    templateId: 'auto_shortcut',
    count: 3,
    name: 'Auto Shortcut',
    hindiTag: 'ऑटो शॉर्टकट',
    category: 'Movement',
    effectType: 'move_forward',
    description: 'Zip through the gallis! Move forward 3 spaces.',
    flavorText: '“Seedha Bazaar Square, bhaiya!”',
    financialConcept: 'Agile distribution.',
  },
  {
    templateId: 'festival_season',
    count: 3,
    name: 'Festival Season',
    hindiTag: 'त्योहारों की रौनक',
    category: 'Economy',
    effectType: 'festival_boost',
    description: 'Food & Cultural rents earn +40% for 2 rounds, plus +₹400.',
    flavorText: 'Marigold garlands bring crowds to every stall.',
    financialConcept: 'Seasonal demand.',
  },
  {
    templateId: 'local_support',
    count: 3,
    name: 'Local Support',
    hindiTag: 'मोहल्ला समर्थन',
    category: 'Negotiation',
    effectType: 'protect_business',
    description: 'Neighbours rally behind you! Gain +2 City Influence.',
    flavorText: 'Nobody sells out when the mohalla stands together.',
    financialConcept: 'Community goodwill.',
  },
  {
    templateId: 'halla_bol',
    count: 3,
    name: 'Halla Bol',
    hindiTag: 'हल्ला बोल',
    category: 'Disruption',
    effectType: 'challenge_rival',
    description: 'Challenge the richest rival (-₹400 to Treasury) and gain +1 Influence.',
    flavorText: 'A lively street rally demands fair trade!',
    financialConcept: 'Fair competition.',
  },
  {
    templateId: 'bhai_ek_deal',
    count: 3,
    name: 'Bhai, Ek Deal',
    hindiTag: 'भाई, एक डील',
    category: 'Negotiation',
    effectType: 'trade_deal',
    description: 'Win-win partnership! Gain +₹450 and +1 City Influence.',
    flavorText: '“You bring the spice, I bring the looms!”',
    financialConcept: 'Win-win partnerships.',
  },
  {
    templateId: 'monsoon',
    count: 3,
    name: 'Monsoon Shower',
    hindiTag: 'मानसून की फुहार',
    category: 'Disruption',
    effectType: 'monsoon_disrupt',
    description: 'Slows Transport rents for 1 round and adds ₹300 to City Treasury.',
    flavorText: 'Cool rain fills the stepwells and slows the carts.',
    financialConcept: 'Weather risk.',
  },
];

export function buildShuffledDeck(): ActionCard[] {
  const deck: ActionCard[] = [];
  let counter = 1;
  for (const tpl of CARD_TEMPLATES) {
    for (let i = 0; i < tpl.count; i++) {
      deck.push({
        id: `${tpl.templateId}_${counter++}`,
        templateId: tpl.templateId,
        name: tpl.name,
        hindiTag: tpl.hindiTag,
        category: tpl.category,
        effectType: tpl.effectType,
        description: tpl.description,
        flavorText: tpl.flavorText,
        financialConcept: tpl.financialConcept,
      });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
