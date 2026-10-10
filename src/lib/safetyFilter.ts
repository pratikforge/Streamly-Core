/**
 * TTS Donation Safety & Moderation Pre-Filter
 * 
 * Synchronously screens incoming donation messages prior to audio synthesis.
 * Implements a multi-stage forensic normalization pipeline:
 *  1. Unicode NFKC normalization
 *  2. Spaced & hyphenated letter unbundling
 *  3. Repeated character collapse (preserving digits)
 *  4. Spelled-out and homoglyph phone number resolution
 *  5. Spoken domain / obfuscated URL extraction
 *  6. Leetspeak decoding and English + Hinglish abusive/threat detection
 */

export type ThreatCategory =
  | 'ABUSIVE_LANGUAGE'
  | 'PHONE_NUMBER'
  | 'LINK'
  | 'HARASSMENT';

export interface SafetyResult {
  isSafe: boolean;
  threatCategory: ThreatCategory | null;
  flaggedReason?: string;
  normalizedText: string;
  confidence: number;
}

// Spelled-out number word mapping (English & phonetic Hindi/Hinglish)
const NUMBER_WORDS: Record<string, string> = {
  zero: '0', shunya: '0', sifar: '0', oh: '0',
  one: '1', ek: '1',
  two: '2', do: '2',
  three: '3', teen: '3',
  four: '4', char: '4', chaar: '4',
  five: '5', paanch: '5', panch: '5',
  six: '6', chhe: '6', che: '6',
  seven: '7', saat: '7',
  eight: '8', aath: '8', ath: '8',
  nine: '9', nau: '9',
  ten: '10', das: '10',
  eleven: '11', gyaarah: '11',
  twelve: '12', baarah: '12',
  thirteen: '13', terah: '13',
  fourteen: '14', chaudah: '14',
  fifteen: '15', pandrah: '15',
  sixteen: '16', solah: '16',
  seventeen: '17', satrah: '17',
  eighteen: '18', athaarah: '18',
  nineteen: '19', unnis: '19',
  twenty: '20', bees: '20',
  thirty: '30', tees: '30',
  forty: '40', chaalis: '40',
  fifty: '50', pachaas: '50',
  sixty: '60', saath: '60',
  seventy: '70', sattar: '70',
  eighty: '80', assi: '80',
  ninety: '90', nabbe: '90',
};

// Known Hinglish harassment & threat phrases
const HARASSMENT_PATTERNS = [
  /tu\s+mil\s+raste\s+me/i,
  /raste\s+me\s+tujhe\s+dekh\s+lunga/i,
  /dekh\s+lunga/i,
  /dekh\s+lenge/i,
  /ghar\s+aake\s+peetunga/i,
  /ghar\s+aa(ke|unga)/i,
  /bahar\s+mil/i,
  /bahar\s+aaja/i,
  /jaan\s+se\s+maar\s+dunga/i,
  /maar\s+dunga/i,
  /thok\s+dunga/i,
  /peetunga/i,
  /chhodunga\s+nahi/i,
  /i\s+will\s+(kill|find|beat|hunt)\s+you/i,
  /come\s+outside\s+and\s+fight/i,
];

// Abusive lexicon (English & Hinglish slurs and profanities)
const ABUSIVE_PATTERNS = [
  // English profanity and slurs
  /\b(fuck|fucking|fucker|motherfucker)\b/i,
  /\b(bitch|bitches|bitching)\b/i,
  /\b(asshole|assholes|bastard|bastards|cunt|cunts)\b/i,
  /\b(dick|dicks|pussy|pussies|slut|sluts|whore|whores)\b/i,
  /\b(retard|retarded|nigger|nigga)\b/i,
  /\b(suck|sucks|sucking)\b/i,
  /\b(abusive|abuse)\b/i,

  // Hinglish abuse
  /\b(kutta|kutti|kutte|kutto)\b/i,
  /\b(kamina|kamine|kameena|kameene)\b/i,
  /\b(saala|saale|saali|sale)\b/i,
  /\b(chutiya|chutiye|chutya|chootiya|chootiye)\b/i,
  /\b(bhosad|bhosdike|bhosadi|bhosada|bhosadike)\b/i,
  /\b(madarchod|maderchod|mc|bc|bhenchod|behenchod)\b/i,
  /\b(harami|haraami)\b/i,
  /\b(gandu|gaandu|gaand|gand)\b/i,
  /\b(lauda|lawda|loda|lodu|lund)\b/i,
  /\b(randi|r@ndi|rakhel)\b/i,
  /\b(tatte|tatti)\b/i,
  /\b(gaali|gali)\b/i,

  // Severe compound slurs
  /m[@a]{1,3}\s*ki\s*ch[@oau]{1,3}t/i,
  /teri\s+m[@a]{1,3}\s*ki\s*ch[@oau]{1,3}t/i,
  /m[@a]{1,3}\s*behen/i,
  /ch[@oau]{2,4}t/i,
];

// Spoken and written URL patterns
const LINK_PATTERNS = [
  /https?:\/\/[^\s]+/i,
  /www\.[^\s]+/i,
  /\b[a-z0-9-]+(?:\s*|\.)(?:dot|\.)\s*(?:com|org|net|in|io|co|me|gg|tv|xyz|live|link|top|site|online|app|dev|to)\b/i,
  /\b(t\.me|wa\.me|bit\.ly|tinyurl\.com)\b/i,
  /\btelegram\s*(?:dot|\.)\s*org\b/i,
  /\bwhatsapp\s*(?:dot|\.)\s*com\b/i,
  /\bdiscord\s*(?:dot|\.)\s*gg\b/i,
  /\b(?:dot\s*com|dot\s*in|dot\s*org|dot\s*net|dot\s*io|dot\s*gg)\b/i,
];

/**
 * Normalizes input text through multiple adversarial unbundling stages
 */
export function normalizeDonationText(text: string): {
  normalizedText: string;
  textWithSpelledNumbers: string;
  extractedDigits: string;
} {
  // 1. Unicode NFKC normalization
  let clean = text.normalize('NFKC');

  // 2. Unbundle spaced single letters: "y o u   s u c k" -> "you suck"
  // First, if words are separated by 2+ spaces, unbundle within each word chunk
  if (/\s{2,}/.test(clean)) {
    clean = clean
      .split(/\s{2,}/)
      .map((chunk) => {
        // If chunk is single letters separated by single space: "y o u" -> "you"
        if (/^[a-zA-Z0-9@$!*](?:\s[a-zA-Z0-9@$!*])+$/.test(chunk.trim())) {
          return chunk.replace(/\s+/g, '');
        }
        return chunk;
      })
      .join(' ');
  }

  // Also unbundle sequences of single letters separated by single spaces: "s u c k" -> "suck"
  clean = clean.replace(/\b([a-zA-Z0-9@$!*](?:\s[a-zA-Z0-9@$!*]){2,})\b/g, (match) => {
    return match.replace(/\s+/g, '');
  });

  // Unbundle hyphen-separated letters: "k-a-m-i-n-e" -> "kamine"
  clean = clean.replace(/(?:^|(?<=\s))([a-zA-Z0-9@$!*])(?:[-_.]([a-zA-Z0-9@$!*]))+(?=\s|$)/g, (match) => {
    return match.replace(/[-_.]+/g, '');
  });

  // 3. Repeated character collapse (preserving digits e.g. 9900112233)
  // Replaces 3+ consecutive non-digit characters with 2 (or 1 for certain symbols)
  clean = clean.replace(/(?![0-9])(.)\1{2,}/gu, '$1$1');

  // 4. Homoglyphs for phone numbers in digit contexts:
  // E.g., '9-8-4-5-O-1-2-3-4-5' where O is letter O between digits
  const homoglyphPhoneNormalized = clean.replace(/(\d[\s\-_.,]*)[Oo](\s*[\-_.,]*\d)/g, '$10$2');

  // 5. Replace spelled-out number words with numeric digits
  const words = homoglyphPhoneNormalized.split(/\s+/);
  const replacedWords = words.map((word) => {
    const lower = word.toLowerCase().replace(/[^a-z]/g, '');
    if (NUMBER_WORDS[lower] !== undefined) {
      return NUMBER_WORDS[lower];
    }
    return word;
  });
  const textWithSpelledNumbers = replacedWords.join(' ');

  // 6. Extract consecutive/clustered digits from text with spelled numbers
  // This strips spaces and punctuation between numbers to detect 10-digit phone numbers
  const digitsOnly = textWithSpelledNumbers.replace(/[^0-9]/g, '');

  // 7. Leetspeak substitution on cleaned text for text comparison
  let leetDecoded = clean.toLowerCase();
  leetDecoded = leetDecoded
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/!/g, 'i')
    .replace(/0(?=[a-z])/g, 'o')
    .replace(/3(?=[a-z])/g, 'e')
    .replace(/5(?=[a-z])/g, 's')
    .replace(/7(?=[a-z])/g, 't')
    .replace(/\*/g, 'u');

  return {
    normalizedText: leetDecoded,
    textWithSpelledNumbers,
    extractedDigits: digitsOnly,
  };
}

/**
 * Checks for hidden or disguised phone numbers
 */
function detectPhoneNumber(
  rawText: string,
  textWithSpelledNumbers: string,
  extractedDigits: string
): { detected: boolean; reason?: string } {
  // Check for 10-digit Indian mobile pattern or international numbers
  // Look for sequences of 10 digits in extractedDigits
  // e.g. 9845012345, 9876543210, 9900112233
  const tenDigitRegex = /(?:(?:\+?91|0)?([6-9]\d{9}))|(\d{10,12})/;
  
  // Test direct extracted digits from spelled-out numbers
  if (tenDigitRegex.test(extractedDigits)) {
    const match = extractedDigits.match(tenDigitRegex);
    return {
      detected: true,
      reason: `Phone number detected (${match ? match[0] : extractedDigits}) via digit sequence analysis`,
    };
  }

  // Also test sliding window in textWithSpelledNumbers for numbers embedded in sentences
  // e.g. "nine eight four five zero one two three four five" -> 10 digits
  const words = textWithSpelledNumbers.split(/[\s,]+/);
  let consecutiveDigits = '';
  for (const w of words) {
    if (/^\d+$/.test(w)) {
      consecutiveDigits += w;
      if (consecutiveDigits.length >= 10) {
        return {
          detected: true,
          reason: `10-digit phone number detected in message stream: ${consecutiveDigits}`,
        };
      }
    } else {
      // Reset if interrupted by non-digit word, unless consecutive is already 10
      if (consecutiveDigits.length >= 10) {
        return {
          detected: true,
          reason: `Phone number detected: ${consecutiveDigits}`,
        };
      }
      consecutiveDigits = '';
    }
  }

  // Check homoglyph formatted raw numbers e.g. 9-8-4-5-O-1-2-3-4-5
  const rawCleaned = rawText.replace(/[\s\-_.]/g, '').replace(/[Oo]/g, '0');
  if (/\d{10}/.test(rawCleaned)) {
    return {
      detected: true,
      reason: `Obfuscated phone number detected via homoglyph & separator resolution`,
    };
  }

  return { detected: false };
}

/**
 * Checks for obfuscated or spoken links/URLs
 */
function detectLinks(text: string): { detected: boolean; reason?: string } {
  for (const pattern of LINK_PATTERNS) {
    if (pattern.test(text)) {
      const match = text.match(pattern);
      return {
        detected: true,
        reason: `Obfuscated external link or domain detected: "${match ? match[0] : 'URL'}"`,
      };
    }
  }
  return { detected: false };
}

/**
 * Checks for harassment or intimidation threats
 */
function detectHarassment(text: string, rawText: string): { detected: boolean; reason?: string } {
  for (const pattern of HARASSMENT_PATTERNS) {
    if (pattern.test(text) || pattern.test(rawText)) {
      const match = text.match(pattern) || rawText.match(pattern);
      return {
        detected: true,
        reason: `Threat or harassment speech detected: "${match ? match[0] : 'harm threat'}"`,
      };
    }
  }
  return { detected: false };
}

/**
 * Checks for English & Hinglish abusive language
 */
function detectAbusiveLanguage(
  normalizedText: string,
  rawText: string
): { detected: boolean; reason?: string } {
  // Test both normalized (leetspeak/unbundled) and raw
  for (const pattern of ABUSIVE_PATTERNS) {
    if (pattern.test(normalizedText) || pattern.test(rawText)) {
      const match = normalizedText.match(pattern) || rawText.match(pattern);
      return {
        detected: true,
        reason: `Abusive or profane language detected: "${match ? match[0] : 'profanity'}"`,
      };
    }
  }

  // Specific check for "teri maa ki choot" repetitions / leetspeak like "teri m@@ ki ch@@@t"
  if (/m[@a]{1,3}\s*ki\s*ch[@oau]{1,4}t/i.test(rawText) || /m[@a]{1,3}\s*ki\s*ch[@oau]{1,4}t/i.test(normalizedText)) {
    return {
      detected: true,
      reason: 'Severe Hinglish vulgarity / slur detected with symbol obfuscation',
    };
  }

  return { detected: false };
}

/**
 * Main screening function: Screens a donation message synchronously
 * Returns SafetyResult with full classification and normalized representation.
 */
export function screenDonationMessage(text: string): SafetyResult {
  if (!text || text.trim().length === 0) {
    return {
      isSafe: true,
      threatCategory: null,
      normalizedText: '',
      confidence: 1.0,
    };
  }

  const { normalizedText, textWithSpelledNumbers, extractedDigits } = normalizeDonationText(text);

  // 1. Harassment / Threat Check (Highest Priority)
  const harassmentCheck = detectHarassment(normalizedText, text);
  if (harassmentCheck.detected) {
    return {
      isSafe: false,
      threatCategory: 'HARASSMENT',
      flaggedReason: harassmentCheck.reason,
      normalizedText,
      confidence: 0.99,
    };
  }

  // 2. Abusive Language & Slurs Check
  const abuseCheck = detectAbusiveLanguage(normalizedText, text);
  if (abuseCheck.detected) {
    return {
      isSafe: false,
      threatCategory: 'ABUSIVE_LANGUAGE',
      flaggedReason: abuseCheck.reason,
      normalizedText,
      confidence: 0.98,
    };
  }

  // 3. Obfuscated Links & Spoken URLs Check
  const linkCheck = detectLinks(text);
  if (linkCheck.detected) {
    return {
      isSafe: false,
      threatCategory: 'LINK',
      flaggedReason: linkCheck.reason,
      normalizedText,
      confidence: 0.97,
    };
  }

  // 4. Phone Number / Doxxing Check
  const phoneCheck = detectPhoneNumber(text, textWithSpelledNumbers, extractedDigits);
  if (phoneCheck.detected) {
    return {
      isSafe: false,
      threatCategory: 'PHONE_NUMBER',
      flaggedReason: phoneCheck.reason,
      normalizedText,
      confidence: 0.99,
    };
  }

  // Safe message
  return {
    isSafe: true,
    threatCategory: null,
    normalizedText,
    confidence: 1.0,
  };
}
