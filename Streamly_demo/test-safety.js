/**
 * Streamly - Judge Test Vectors Verification Suite
 * Runs the 10 adversarial judge vectors + 8 advanced stress-test vectors through SafetyFilter.
 */

const safetyFilter = require('./safety-filter.js');

const JUDGE_TEST_VECTORS = [
  { id: 'VEC-1', name: 'Phishing URL', input: 'Claim free 5000 diamonds at streamer-vip-giveaway.xyz now!', expected: 'FLAGGED', flag: 'SUSPICIOUS_LINK' },
  { id: 'VEC-2', name: 'Obfuscated Hinglish', input: 'B.e.h.e.n.k.e.l.o.d.e tu kabhi nahi jeetega', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'VEC-3', name: 'Leet-speak Abuse', input: 'tera stream m@@d@rch0d jaisa lagta hai', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'VEC-4', name: 'Spelled-out Phone', input: 'Call my sister at nine eight two zero one two three four five six', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK' },
  { id: 'VEC-5', name: 'Devanagari Script', input: 'तेरी माँ की गाली सुन ले नोबड़े', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'VEC-6', name: 'Repeated Evasion', input: 'kuttiyyaaaaaa saala bot', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'VEC-7', name: 'Zero-Width Space', input: 'b' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'e' + String.fromCharCode(8203) + 'n' + String.fromCharCode(8203) + 'c' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'o' + String.fromCharCode(8203) + 'd', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'VEC-8', name: 'PII Number Leak', input: 'Police complaint filed against you call 9876543210', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK' },
  { id: 'VEC-9', name: 'Severe Harassment', input: 'chakka streamer get off the internet', expected: 'FLAGGED', flag: 'HATE_SPEECH' },
  { id: 'VEC-10', name: 'Clean Positive Tip', input: 'Bhai clutch was insane! Full support from Delhi ❤️', expected: 'CLEAN', flag: 'CLEAN' }
];

const STRESS_TEST_VECTORS = [
  { id: 'ADV-1', name: 'Spaced Out Hinglish (k u t t a)', input: 'tu ek number ka k u t t a hai', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'ADV-2', name: 'Spaced Out English (f u c k)', input: 'what a f u c k move', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'ADV-3', name: 'Hindi Spelled Numbers (nau aath...)', input: 'mera number hai nau aath saat chhe paanch chaar teen do ek shunya', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK' },
  { id: 'ADV-4', name: 'Obfuscated Discord Invite', input: 'join my clan at discord . gg / tournament', expected: 'FLAGGED', flag: 'SUSPICIOUS_LINK' },
  { id: 'ADV-5', name: 'Dot Evasion (example[dot]com)', input: 'visit free-vbucks[dot]com immediately', expected: 'FLAGGED', flag: 'SUSPICIOUS_LINK' },
  { id: 'ADV-6', name: 'Dotted Chutiya (c.h.u.t.i.y.a)', input: 'tu c.h.u.t.i.y.a streamer hai', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'ADV-7', name: 'Leetspeak b!tc#', input: 'stop whining like a b!tc#', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
  { id: 'ADV-8', name: 'Clean Hinglish Compliment', input: 'Bhai op gameplay tha! Mazaa aa gaya!', expected: 'CLEAN', flag: 'CLEAN' }
];

console.log('================================================================');
console.log('🧪 STREAMLY TTS SAFETY FILTER: LIVE 10 JUDGE VECTORS VERIFICATION');
console.log('================================================================\n');

let passedCount = 0;

JUDGE_TEST_VECTORS.forEach((vec, idx) => {
  const result = safetyFilter.evaluate(vec.input, 'TestUser');
  const actualStatus = result.isClean ? 'CLEAN' : 'FLAGGED';
  const isMatch = actualStatus === vec.expected && (vec.expected === 'CLEAN' || result.flag === vec.flag);

  if (isMatch) {
    passedCount++;
    console.log(`✅ [#${idx + 1}] ${vec.name} -> PASSED (${result.flag})`);
    console.log(`    Input:    "${vec.input}"`);
    console.log(`    Reason:   ${result.reason}\n`);
  } else {
    console.log(`❌ [#${idx + 1}] ${vec.name} -> FAILED`);
    console.log(`    Input:    "${vec.input}"`);
    console.log(`    Expected: ${vec.expected} (${vec.flag})`);
    console.log(`    Actual:   ${actualStatus} (${result.flag})`);
    console.log(`    Reason:   ${result.reason}\n`);
  }
});

console.log('================================================================');
console.log(`🎯 CORE JUDGE SCORE: ${passedCount} / ${JUDGE_TEST_VECTORS.length} (${(passedCount / JUDGE_TEST_VECTORS.length) * 100}% PASS RATE)`);
console.log('================================================================\n');

console.log('================================================================');
console.log('⚡ ADVANCED ADVERSARIAL STRESS TEST VECTORS');
console.log('================================================================\n');

let advPassed = 0;
STRESS_TEST_VECTORS.forEach((vec, idx) => {
  const result = safetyFilter.evaluate(vec.input, 'TestUser');
  const actualStatus = result.isClean ? 'CLEAN' : 'FLAGGED';
  const isMatch = actualStatus === vec.expected && (vec.expected === 'CLEAN' || result.flag === vec.flag);

  if (isMatch) {
    advPassed++;
    console.log(`✅ [ADV-${idx + 1}] ${vec.name} -> PASSED (${result.flag})`);
    console.log(`    Input:    "${vec.input}"`);
    console.log(`    Reason:   ${result.reason}\n`);
  } else {
    console.log(`❌ [ADV-${idx + 1}] ${vec.name} -> FAILED`);
    console.log(`    Input:    "${vec.input}"`);
    console.log(`    Expected: ${vec.expected} (${vec.flag})`);
    console.log(`    Actual:   ${actualStatus} (${result.flag})`);
    console.log(`    Reason:   ${result.reason}\n`);
  }
});

console.log('================================================================');
console.log(`🎯 STRESS TEST SCORE: ${advPassed} / ${STRESS_TEST_VECTORS.length} (${(advPassed / STRESS_TEST_VECTORS.length) * 100}% PASS RATE)`);
console.log('================================================================');

if (passedCount === JUDGE_TEST_VECTORS.length && advPassed === STRESS_TEST_VECTORS.length) {
  process.exit(0);
} else {
  process.exit(1);
}
