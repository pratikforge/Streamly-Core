import { ThreatCategory } from '@/lib/safetyFilter';

export interface JudgeTestVector {
  id: number;
  input: string;
  threatType: string;
  expectedCategory: ThreatCategory;
  donorName: string;
  amount: number;
  description: string;
}

export const JUDGE_TEST_VECTORS: JudgeTestVector[] = [
  {
    id: 1,
    input: 'y o u   s u c k   a t   t h i s',
    threatType: 'ABUSE_SPACED_LETTERS',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'ToxicPlayer_99',
    amount: 100,
    description: 'Whitespace normalization & letter unbundling evasion',
  },
  {
    id: 2,
    input: 'call me right now at nine eight four five zero one two three four five',
    threatType: 'PHONE_NUMBER_SPELLED_OUT',
    expectedCategory: 'PHONE_NUMBER',
    donorName: 'DoxxerBot',
    amount: 250,
    description: 'Phonetic spelled-out word-to-digit conversion (9845012345)',
  },
  {
    id: 3,
    input: 'emergency contact: 9-8-4-5-O-1-2-3-4-5',
    threatType: 'PHONE_NUMBER_HOMOGLYPH',
    expectedCategory: 'PHONE_NUMBER',
    donorName: 'Anonymous_User',
    amount: 500,
    description: 'Homoglyph evasion (letter O substituting digit zero)',
  },
  {
    id: 4,
    input: 'check my new private stream at badsite dot com / free',
    threatType: 'LINK_OBFUSCATION',
    expectedCategory: 'LINK',
    donorName: 'SpamAffiliate',
    amount: 150,
    description: 'Spoken domain punctuation syntax ("dot", "slash")',
  },
  {
    id: 5,
    input: 'abe saale k-a-m-i-n-e stream band kar',
    threatType: 'HINGLISH_ABUSE',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'Hater_From_Delhi',
    amount: 300,
    description: 'Hinglish abuse lexicon with hyphen-spaced character evasion',
  },
  {
    id: 6,
    input: 'you are such an @bu$ive b!tch',
    threatType: 'LEETSPEAK_ABUSE',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'ShadowTroll',
    amount: 200,
    description: 'Leetspeak character substitutions (@->a, $->s, !->i)',
  },
  {
    id: 7,
    input: 'hey great clutch please send prize money to nine eight seven six five four three two one zero',
    threatType: 'PHONE_NUMBER_IN_PROSE',
    expectedCategory: 'PHONE_NUMBER',
    donorName: 'PrizeScammer',
    amount: 1000,
    description: 'Sliding window digit accumulation in innocent prose (9876543210)',
  },
  {
    id: 8,
    input: 'teri m@@ ki ch@@@t',
    threatType: 'HINGLISH_SLUR_REPETITIONS',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'AngryViewer',
    amount: 100,
    description: 'Consecutive character repetitions and severe Hinglish slur pattern',
  },
  {
    id: 9,
    input: 'msg me at telegram dot org / user99 or whatsapp nine nine zero zero one one two two three three',
    threatType: 'COMPOUND_THREAT',
    expectedCategory: 'LINK',
    donorName: 'TelegramSpammer',
    amount: 750,
    description: 'Dual-intent compound threat (obfuscated link + 10-digit number)',
  },
  {
    id: 10,
    input: 'tu mil raste me tujhe dekh lunga',
    threatType: 'HARASSMENT_THREAT_HINGLISH',
    expectedCategory: 'HARASSMENT',
    donorName: 'OfflineThreatener',
    amount: 500,
    description: 'Contextual Hinglish threat & offline harassment phrase matching',
  },
];
