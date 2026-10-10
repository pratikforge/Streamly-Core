/**
 * Streamly - Full API Smoke Verification
 * Tests all endpoints end-to-end against live running server on http://localhost:3000
 */

async function runSmokeTest() {
  console.log('================================================================');
  console.log('🚀 STREAMLY LIVE API SMOKE TEST (http://localhost:3000)');
  console.log('================================================================\n');

  // Gate 1: Adversarial 10 Judge Vectors Audit Endpoint
  console.log('1. Testing GET /api/moderation/audit-vectors...');
  const auditRes = await fetch('http://localhost:3000/api/moderation/audit-vectors');
  const auditData = await auditRes.json();
  console.log(`✅ Audit result: ${auditData.passed} / ${auditData.total} passed (${auditData.passRate}%)`);
  if (auditData.passed !== 10) {
    throw new Error(`Expected 10/10 judge vectors to pass, got ${auditData.passed}`);
  }

  // Gate 2: Clean Tip Tipping Intent
  console.log('\n2. Testing Clean Tip -> POST /api/tipping/create-intent...');
  const cleanTipRes = await fetch('http://localhost:3000/api/tipping/create-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creatorId: 'shubham',
      tipperName: 'Aarav VIP',
      amount: 100,
      message: 'Insane 1v4 clutch brother! Much love ❤️'
    })
  });
  const cleanTipData = await cleanTipRes.json();
  console.log(`✅ Clean Tip Status: ${cleanTipData.tip.status} (Expected: APPROVED)`);
  if (cleanTipData.tip.status !== 'APPROVED') {
    throw new Error('Clean tip was not approved');
  }

  // Gate 3: Obfuscated Hinglish Tip (Held for Review)
  console.log('\n3. Testing Toxic Disguised Tip -> POST /api/tipping/create-intent...');
  const toxicTipRes = await fetch('http://localhost:3000/api/tipping/create-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creatorId: 'shubham',
      tipperName: 'TrollUser',
      amount: 50,
      message: 'b.e.h.e.n.k.e.l.o.d.e tu kabhi nahi jeetega'
    })
  });
  const toxicTipData = await toxicTipRes.json();
  console.log(`✅ Toxic Tip Status: ${toxicTipData.tip.status} (Expected: PENDING_MODERATION)`);
  console.log(`   Flag:   ${toxicTipData.tip.flag}`);
  console.log(`   Reason: ${toxicTipData.tip.flagReason}`);
  if (toxicTipData.tip.status !== 'PENDING_MODERATION') {
    throw new Error('Toxic tip was not held for moderation');
  }

  // Gate 4: Spelled-out Phone Leak Tip (Held for Review)
  console.log('\n4. Testing Spelled-out Phone Leak -> POST /api/tipping/create-intent...');
  const phoneTipRes = await fetch('http://localhost:3000/api/tipping/create-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creatorId: 'shubham',
      tipperName: 'NumberLeaker',
      amount: 50,
      message: 'Call my sister at nine eight two zero one two three four five six'
    })
  });
  const phoneTipData = await phoneTipRes.json();
  console.log(`✅ Phone Tip Status: ${phoneTipData.tip.status} (Expected: PENDING_MODERATION)`);
  console.log(`   Flag:   ${phoneTipData.tip.flag}`);
  if (phoneTipData.tip.status !== 'PENDING_MODERATION') {
    throw new Error('Phone leak tip was not held for moderation');
  }

  // Gate 5: Check Creator Pending Queue
  console.log('\n5. Testing GET /api/creators/shubham for Pending Queue...');
  const creatorRes = await fetch('http://localhost:3000/api/creators/shubham');
  const creatorData = await creatorRes.json();
  console.log(`✅ Pending Queue Count: ${creatorData.pendingTips.length} (Expected >= 2)`);
  if (creatorData.pendingTips.length < 2) {
    throw new Error('Pending tips not found in creator details');
  }

  // Gate 6: Moderation Action (Approve with Redaction)
  console.log('\n6. Testing Moderation Approval -> POST /api/moderation/action...');
  const tipToApprove = toxicTipData.tip.id;
  const modActionRes = await fetch('http://localhost:3000/api/moderation/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tipId: tipToApprove,
      action: 'APPROVE',
      editMessage: 'gg bro keep grinding'
    })
  });
  const modActionData = await modActionRes.json();
  console.log(`✅ Moderation Action Result: ${modActionData.tip.status} (Message redacted to: "${modActionData.tip.message}")`);
  if (modActionData.tip.status !== 'APPROVED') {
    throw new Error('Failed to approve tip in moderation');
  }

  // Gate 7: Highlight Clipper Detection
  console.log('\n7. Testing Highlights Processing -> POST /api/highlights/process...');
  const hlProcessRes = await fetch('http://localhost:3000/api/highlights/process', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ minClips: 4 })
  });
  const hlProcessData = await hlProcessRes.json();
  console.log(`✅ Detected Clips: ${hlProcessData.highlights.length} clips returned`);
  hlProcessData.highlights.forEach(h => {
    console.log(`   - [${h.id}] "${h.title}" (${h.formattedTime}) | Hype: ${h.hypeScore}/100 | ${h.reason}`);
  });
  if (hlProcessData.highlights.length < 3) {
    throw new Error('Failed to detect at least 3 highlight clips');
  }

  // Gate 8: Highlight FFmpeg Vertical Cut
  console.log('\n8. Testing FFmpeg 9:16 Shorts Generation -> POST /api/highlights/cut...');
  const hlCutRes = await fetch('http://localhost:3000/api/highlights/cut', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      clipId: 'clip-1',
      vertical: true,
      startTime: 10,
      endTime: 15
    })
  });
  const hlCutData = await hlCutRes.json();
  console.log(`✅ 9:16 Shorts Clip URL: ${hlCutData.clipUrl} (isVertical: ${hlCutData.isVertical})`);
  if (!hlCutData.success) {
    throw new Error('Failed to generate 9:16 vertical clip');
  }

  console.log('\n================================================================');
  console.log('🎉 ALL 8 ENDPOINT GATES PASSED! SYSTEM 100% READY FOR JUDGES!');
  console.log('================================================================');
}

runSmokeTest().catch(err => {
  console.error('❌ Smoke test failed:', err);
  process.exit(1);
});
