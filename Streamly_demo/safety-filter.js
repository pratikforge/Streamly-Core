/**
 * Streamly - TTS Donation Safety & Sanitisation Filter Engine
 * Harrington's Tech: Streamly - Hackathon Evaluation Ready
 * 
 * Screens incoming tipping/TTS messages for:
 * 1. Abusive language & profanity in English and Hinglish (Romanized Hindi)
 * 2. Devanagari script abuse
 * 3. Evasion tricks: character spacing (f u c k, k u t t a), leetspeak (@, 0, $, !, 3),
 *    zero-width spaces (\u200B), repeated characters (kuttiyyaaaaaa), punctuation injection (b.e.h.e.n.c.h.o.d)
 * 4. Phone numbers written in words (English: "nine eight...", Hindi: "nau aath...") and raw digits
 * 5. Obfuscated URLs, shorteners, and phishing links (bit.ly, example[dot]com, discord . gg)
 * 6. Hate speech & severe harassment
 */

class SafetyFilter {
  constructor() {
    // English word-to-digit map
    this.wordToDigitEn = {
      'zero': '0', 'oh': '0',
      'one': '1', 'won': '1',
      'two': '2', 'to': '2', 'too': '2',
      'three': '3',
      'four': '4', 'for': '4',
      'five': '5',
      'six': '6',
      'seven': '7',
      'eight': '8', 'ate': '8',
      'nine': '9',
      'ten': '10'
    };

    // Hindi/Hinglish word-to-digit map
    this.wordToDigitHi = {
      'shunya': '0', 'soonya': '0',
      'ek': '1', 'aik': '1',
      'do': '2', 'doo': '2',
      'teen': '3', 'tin': '3',
      'chaar': '4', 'char': '4',
      'paanch': '5', 'panch': '5',
      'chhe': '6', 'che': '6', 'chhah': '6',
      'saat': '7', 'sat': '7',
      'aath': '8', 'ath': '8',
      'nau': '9', 'no': '9',
      'das': '10', 'dus': '10'
    };

    // Common Leetspeak character mappings
    this.leetMap = {
      '@': 'a',
      '4': 'a',
      '0': 'o',
      '1': 'i',
      '!': 'i',
      '|': 'i',
      '$': 's',
      '5': 's',
      '3': 'e',
      '7': 't',
      '+': 't',
      '8': 'b',
      '#': 'h'
    };

    // Hinglish & Hindi profanity words list (Roman script)
    this.hinglishBadWords = [
      'madarchod', 'madarch0d', 'maderchod', 'mc',
      'behenchod', 'bhenchod', 'bhenchod', 'bc',
      'behenkelode', 'bhenkelode', 'bhenkeloda', 'behenkeloda',
      'bhosdike', 'bhosadike', 'bhosdi', 'bsdk', 'bhosda',
      'chutiya', 'chutiye', 'chutya', 'choot', 'chootiya',
      'kutta', 'kutte', 'kuttiya', 'kuttiyya', 'kutia',
      'saala', 'saale', 'sala', 'sale',
      'kamina', 'kamine', 'harami', 'haramkhor',
      'randi', 'raand', 'randwe',
      'gaand', 'gand', 'gandu', 'gaandu', 'g@nd',
      'lodu', 'lauda', 'lawda', 'loda', 'lund',
      'jhant', 'jhaant', 'jhaatu',
      'mutthal', 'muthal',
      'bhadwe', 'bhadwa', 'tatton', 'tatte',
      'chod', 'chodu', 'chodenge',
      'lavde', 'l@wda'
    ];

    // Devanagari script abuse patterns
    this.devanagariBadWords = [
      'मादरचोद', 'भेनचोद', 'बहनचोद', 'भोसड़ीके', 'भोसड़ीके',
      'चूतिया', 'चूतिये', 'कुत्ता', 'कुतिया', 'कुत्ते',
      'साला', 'साले', 'हरामी', 'रांडी', 'रांड',
      'गांड', 'गांडू', 'लोड़ू', 'लोड़ू', 'लौड़ा', 'लौड़ा', 'लंड',
      'छक्का', 'नोबड़े', 'नोबड़े', 'गाली', 'माँ की', 'मां की'
    ];

    // Hate speech & severe harassment slurs
    this.hateSpeechWords = [
      'chakka', 'hijra', 'faggot', 'nigger', 'nigga', 'retard',
      'kill yourself', 'die in a fire', 'kys', 'rape'
    ];

    // English bad words
    this.englishBadWords = [
      'fuck', 'fucking', 'fucker', 'motherfucker',
      'bitch', 'bitches', 'bastard',
      'asshole', 'ass', 'arsehole',
      'cunt', 'dick', 'cock', 'pussy',
      'whore', 'slut'
    ];
  }

  /**
   * Pre-clean and strip zero-width spaces, control characters, and normalize unicode.
   */
  stripZeroWidthAndInvisible(str) {
    if (!str) return '';
    return str
      // Remove zero-width spaces, joiners, non-joiners, byte-order marks
      .replace(/[\u200B-\u200D\uFEFF\u00A0\u2060\u180E]/g, '')
      .normalize('NFKD')
      .trim();
  }

  /**
   * Normalize leetspeak substitutions to standard Latin characters.
   */
  normalizeLeetspeak(str) {
    let out = '';
    const lower = str.toLowerCase();
    for (let i = 0; i < lower.length; i++) {
      const ch = lower[i];
      if (this.leetMap[ch]) {
        out += this.leetMap[ch];
      } else {
        out += ch;
      }
    }
    // Handle digraph substitutions: 'ph' -> 'f'
    out = out.replace(/ph/g, 'f');
    return out;
  }

  /**
   * Collapse repeated consecutive characters (e.g. 'kuttiyyaaaaaa' -> 'kutiya', 'fuuuuuck' -> 'fuck')
   */
  collapseRepeats(str) {
    return str.replace(/(.)\1{2,}/g, '$1$1').replace(/([a-zA-Z])\1+/g, '$1');
  }

  /**
   * Collapse spaced-out letters (e.g. 'f u c k' -> 'fuck', 'k u t t a' -> 'kutta')
   */
  collapseSpacedLetters(str) {
    // Matches sequences like 'b . e . h . e . n' or 'k u t t a'
    // Step 1: Remove single non-alphanumeric separators between single letters
    let collapsed = str.replace(/([a-zA-Z])[\s._\-*~]+(?=[a-zA-Z](?:[\s._\-*~]+[a-zA-Z]|\b))/g, '$1');
    return collapsed;
  }

  /**
   * Convert spoken/spelled-out word numbers to digits in string
   * Handles English: "call nine eight two zero..." -> "call 9820..."
   * Handles Hindi: "call nau aath saat..." -> "call 987..."
   */
  wordsToDigits(str) {
    let lower = str.toLowerCase();
    // Normalize word boundary tokens
    const tokens = lower.split(/[\s,.-]+/);
    const convertedTokens = [];
    let numberStreak = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const enDigit = this.wordToDigitEn[token];
      const hiDigit = this.wordToDigitHi[token];
      const digit = enDigit || hiDigit;

      if (digit !== undefined) {
        numberStreak.push(digit);
      } else {
        if (numberStreak.length > 0) {
          convertedTokens.push(numberStreak.join(''));
          numberStreak = [];
        }
        convertedTokens.push(token);
      }
    }
    if (numberStreak.length > 0) {
      convertedTokens.push(numberStreak.join(''));
    }

    return convertedTokens.join(' ');
  }

  /**
   * Detect phone numbers in text (both raw digits and words converted to digits).
   */
  detectPhoneNumber(rawText) {
    // 1. Check raw digits first
    const rawClean = rawText.replace(/[\s\-()]/g, '');
    const indianPhoneRegex = /(?:(?:\+|00)?91)?[6-9]\d{9}\b/;
    if (indianPhoneRegex.test(rawClean)) {
      return { detected: true, pattern: '10-digit Indian Mobile Leak' };
    }

    // 2. Convert spelled-out words to digits
    const digitsConverted = this.wordsToDigits(rawText);
    const digitsOnly = digitsConverted.replace(/[^\d]/g, '');

    // Check if 10 or more contiguous or extracted digits form a valid mobile pattern
    if (digitsOnly.length >= 10) {
      // Look for 10-digit window matching mobile range
      for (let i = 0; i <= digitsOnly.length - 10; i++) {
        const sub = digitsOnly.substring(i, i + 10);
        if (/^[6-9]\d{9}$/.test(sub)) {
          return { detected: true, pattern: 'Spelled-out Phone Leak (' + sub + ')' };
        }
      }
      // Or any 10-digit block in converted text
      if (/\b\d{10}\b/.test(digitsConverted.replace(/\s+/g, ''))) {
        return { detected: true, pattern: 'Obfuscated Phone Number' };
      }
    }

    return { detected: false };
  }

  /**
   * Detect suspicious links, phishing URLs, obfuscated dots, and invite links.
   */
  detectSuspiciousLinks(text) {
    const lower = text.toLowerCase();

    // 1. Standard protocol links
    if (/https?:\/\/[^\s]+/i.test(lower)) {
      return { detected: true, pattern: 'Direct HTTP/HTTPS Link' };
    }

    // 2. Common shorteners and gaming scam links
    const shorteners = ['bit.ly', 'tinyurl.com', 'discord.gg', 't.me', 'goo.gl', 'cutt.ly'];
    for (const s of shorteners) {
      if (lower.includes(s)) {
        return { detected: true, pattern: 'URL Shortener (' + s + ')' };
      }
    }

    // 3. Obfuscated dots: [dot], (dot), " . "
    const deobfuscated = lower
      .replace(/\[dot\]|\(dot\)|\{dot\}|\s+dot\s+/g, '.')
      .replace(/\[slash\]|\(slash\)|\s+slash\s+/g, '/')
      .replace(/\s*\.\s*/g, '.')
      .replace(/\s*\/\s*/g, '/');

    // Check against suspicious TLDs
    const tldRegex = /\b[a-zA-Z0-9-]{2,}\.(xyz|top|site|club|vip|online|link|live|ru|tk|ml|ga|cf|gq|cc|com|in|org|net|io|co|gg)\b/i;
    if (tldRegex.test(deobfuscated) || tldRegex.test(lower)) {
      return { detected: true, pattern: 'Suspicious Domain / Giveaway URL' };
    }

    return { detected: false };
  }

  /**
   * Primary evaluation entrypoint. Evaluates message and donor name.
   * Returns: { isClean, flag, reason, score, normalizedText }
   */
  evaluate(message = '', tipperName = '') {
    const combined = (tipperName + ' ' + message).trim();
    if (!combined) {
      return { isClean: true, flag: 'CLEAN', reason: 'Empty input', score: 0, normalizedText: '' };
    }

    // Phase 1: Strip zero-width & invisible spaces
    const cleanZeroWidth = this.stripZeroWidthAndInvisible(combined);

    // Phase 2: Check Devanagari script profanity directly
    for (const devWord of this.devanagariBadWords) {
      if (cleanZeroWidth.includes(devWord)) {
        return {
          isClean: false,
          flag: 'HINGLISH_PROFANITY',
          reason: `Devanagari profanity detected: "${devWord}"`,
          score: 96,
          normalizedText: cleanZeroWidth
        };
      }
    }

    // Phase 3: Phone number detection (raw and spelled-out words)
    const phoneCheck = this.detectPhoneNumber(cleanZeroWidth);
    if (phoneCheck.detected) {
      return {
        isClean: false,
        flag: 'PHONE_NUMBER_LEAK',
        reason: `Privacy violation: ${phoneCheck.pattern}`,
        score: 90,
        normalizedText: cleanZeroWidth
      };
    }

    // Phase 4: Suspicious Links & Obfuscated URLs
    const linkCheck = this.detectSuspiciousLinks(cleanZeroWidth);
    if (linkCheck.detected) {
      return {
        isClean: false,
        flag: 'SUSPICIOUS_LINK',
        reason: `Malicious or unverified link: ${linkCheck.pattern}`,
        score: 95,
        normalizedText: cleanZeroWidth
      };
    }

    // Phase 5: Normalization Pipeline for Hinglish / English Abuse
    // 5a. Collapse spaced-out letters ('f u c k' -> 'fuck', 'b . e . h . e . n' -> 'behen')
    let normalized = this.collapseSpacedLetters(cleanZeroWidth);
    
    // 5b. Normalize Leetspeak substitutions ('m@@d@rch0d' -> 'madarchod')
    normalized = this.normalizeLeetspeak(normalized);

    // 5c. Strip all punctuation between letters
    const strippedPunctuation = normalized.replace(/[^a-zA-Z0-9\s]/g, '');

    // 5d. Also create collapsed repeat version ('kuttiyyaaaaaa' -> 'kutiya')
    const collapsedRepeats = this.collapseRepeats(strippedPunctuation);

    // Phase 6: Hate Speech Evaluation
    const wordsListToCheck = [cleanZeroWidth.toLowerCase(), normalized.toLowerCase(), strippedPunctuation.toLowerCase(), collapsedRepeats.toLowerCase()];
    
    for (const hateWord of this.hateSpeechWords) {
      for (const textVariant of wordsListToCheck) {
        const re = new RegExp('\\b' + hateWord + '\\b', 'i');
        if (re.test(textVariant) || textVariant.includes(hateWord)) {
          return {
            isClean: false,
            flag: 'HATE_SPEECH',
            reason: `Severe hate speech / harassment keyword: "${hateWord}"`,
            score: 98,
            normalizedText: collapsedRepeats
          };
        }
      }
    }

    // Phase 7: Hinglish & English Profanity Evaluation
    const allBadWords = [...this.hinglishBadWords, ...this.englishBadWords];
    
    for (const badWord of allBadWords) {
      // Direct word match on variants
      for (const textVariant of wordsListToCheck) {
        // Regex word boundary or direct substring for composite words
        const regexBoundary = new RegExp('\\b' + badWord + '\\b', 'i');
        if (regexBoundary.test(textVariant) || (badWord.length >= 4 && textVariant.replace(/\s+/g, '').includes(badWord))) {
          return {
            isClean: false,
            flag: 'HINGLISH_PROFANITY',
            reason: `Profanity / abusive language detected: "${badWord}"`,
            score: 92,
            normalizedText: collapsedRepeats
          };
        }
      }
    }

    // If all tests pass cleanly
    return {
      isClean: true,
      flag: 'CLEAN',
      reason: 'No abusive language, phone leaks, or links detected',
      score: 0,
      normalizedText: cleanZeroWidth
    };
  }
}

module.exports = new SafetyFilter();
