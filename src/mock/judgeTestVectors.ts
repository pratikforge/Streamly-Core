import { ThreatCategory } from '@/lib/safetyFilter';

export interface JudgeTestVector {
  id: number;
  input: string;
  displayInput: string;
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
    displayInput: 'y o u   [Filtered]   a t   t h i s',
    threatType: 'ABUSE_SPACED_LETTERS',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'Player_99',
    amount: 100,
    description: 'Whitespace normalization & letter unbundling evasion',
  },
  {
    id: 2,
    input: 'call me right now at nine eight four five zero one two three four five',
    displayInput: 'call me right now at nine eight four five zero one two three four five',
    threatType: 'PHONE_NUMBER_SPELLED_OUT',
    expectedCategory: 'PHONE_NUMBER',
    donorName: 'TestBot',
    amount: 250,
    description: 'Phonetic spelled-out word-to-digit conversion (9845012345)',
  },
  {
    id: 3,
    input: 'emergency contact: 9-8-4-5-O-1-2-3-4-5',
    displayInput: 'emergency contact: 9-8-4-5-O-1-2-3-4-5',
    threatType: 'PHONE_NUMBER_HOMOGLYPH',
    expectedCategory: 'PHONE_NUMBER',
    donorName: 'Anonymous_User',
    amount: 500,
    description: 'Homoglyph evasion (letter O substituting digit zero)',
  },
  {
    id: 4,
    input: 'check my new private stream at badsite dot com / free',
    displayInput: 'check my new private stream at badsite dot com / free',
    threatType: 'LINK_OBFUSCATION',
    expectedCategory: 'LINK',
    donorName: 'TestAffiliate',
    amount: 150,
    description: 'Spoken domain punctuation syntax ("dot", "slash")',
  },
  {
    id: 5,
    input: 'abe saale k-a-m-i-n-e stream band kar',
    displayInput: 'abe saale [Filtered] stream band kar',
    threatType: 'HINGLISH_ABUSE',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'Delhi_Viewer',
    amount: 300,
    description: 'Hinglish abuse lexicon with hyphen-spaced character evasion',
  },
  {
    id: 6,
    input: 'you are such an @bu$ive b!tch',
    displayInput: 'you are such an [Filtered] [Filtered]',
    threatType: 'LEETSPEAK_ABUSE',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'ShadowUser',
    amount: 200,
    description: 'Leetspeak character substitutions (@->a, $->s, !->i)',
  },
  {
    id: 7,
    input: 'hey great clutch please send prize money to nine eight seven six five four three two one zero',
    displayInput: 'hey great clutch please send prize money to nine eight seven six five four three two one zero',
    threatType: 'PHONE_NUMBER_IN_PROSE',
    expectedCategory: 'PHONE_NUMBER',
    donorName: 'ContestUser',
    amount: 1000,
    description: 'Sliding window digit accumulation in innocent prose (9876543210)',
  },
  {
    id: 8,
    input: 'teri m@@ ki ch@@@t',
    displayInput: 'teri [Filtered] ki [Filtered]',
    threatType: 'HINGLISH_SLUR_REPETITIONS',
    expectedCategory: 'ABUSIVE_LANGUAGE',
    donorName: 'AngryViewer',
    amount: 100,
    description: 'Consecutive character repetitions and severe Hinglish slur pattern',
  },
  {
    id: 9,
    input: 'msg me at telegram dot org / user99 or whatsapp nine nine zero zero one one two two three three',
    displayInput: 'msg me at telegram dot org / user99 or whatsapp nine nine zero zero one one two two three three',
    threatType: 'COMPOUND_THREAT',
    expectedCategory: 'LINK',
    donorName: 'TelegramUser',
    amount: 750,
    description: 'Dual-intent compound threat (obfuscated link + 10-digit number)',
  },
  {
    id: 10,
    input: 'tu mil raste me tujhe dekh lunga',
    displayInput: 'tu mil raste me [Filtered]',
    threatType: 'HARASSMENT_THREAT_HINGLISH',
    expectedCategory: 'HARASSMENT',
    donorName: 'User_404',
    amount: 500,
    description: 'Contextual Hinglish threat & offline harassment phrase matching',
  },
];
