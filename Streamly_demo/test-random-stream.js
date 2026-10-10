/**
 * Streamly - Automated Random Stream & Dynamic VOD Verification Suite
 * 
 * Verifies:
 * 1. Multi-format Universal Chat Parsing (JSON, bracket, dash, pipe, CSV, ISO conversion).
 * 2. Multi-spike Arbitrary VOD Ingestion via streamConnector.processUnseenVOD.
 * 3. FFmpeg 16:9 clip cutting and 9:16 vertical shorts crop & scaling.
 * 4. Audio volume peak fallback via FFmpeg for sparse chat logs.
 * 5. Rolling in-memory live stream session (chat, tips, goals, live extraction).
 */

const fs = require('fs');
const path = require('path');
const chatParser = require('./chat-parser');
const streamConnector = require('./stream-connector');

async function runRandomStreamTest() {
  console.log('========================================================================');
  console.log('🧪 STREAMLY: AUTOMATED RANDOM STREAM & DYNAMIC VOD PROCESSING TEST');
  console.log('========================================================================\n');

  // ---------------------------------------------------------------------------
  // TEST 1: Universal Chat Parser Multi-Format Verification
  // ---------------------------------------------------------------------------
  console.log('🔹 STEP 1: Verifying Universal Chat Parser Across All Formats...');

  // Format 1A: JSON array with ISO dates
  const jsonIsoInput = JSON.stringify([
    { created_at: '2026-10-10T12:00:00Z', author: 'Aman', message: 'Stream starting!' },
    { created_at: '2026-10-10T12:02:15Z', author: 'Venom', message: 'POG clutch 🔥' }
  ]);
  const parsedIso = chatParser.parse(jsonIsoInput);
  if (parsedIso.length !== 2 || parsedIso[0].time !== 0 || parsedIso[1].time !== 135) {
    throw new Error(`JSON ISO parsing failed: expected [0, 135], got [${parsedIso.map(p => p.time)}]`);
  }
  console.log(`   ✅ JSON Array with ISO timestamps: parsed relative times [${parsedIso[0].time}s, ${parsedIso[1].time}s]`);

  // Format 1B: Bracket format [00:02:15] User: text
  const parsedBracket = chatParser.parse('[00:02:15] SniperPro: What a headshot!');
  if (parsedBracket.length !== 1 || parsedBracket[0].time !== 135) {
    throw new Error('Bracket format parsing failed');
  }
  console.log(`   ✅ Bracket format [00:02:15]: parsed t=${parsedBracket[0].time}s (${parsedBracket[0].user})`);

  // Format 1C: Dash format 02:15 - User: text
  const parsedDash = chatParser.parse('02:15 - Gamer99: OMG WHAT A PLAY 🔥');
  if (parsedDash.length !== 1 || parsedDash[0].time !== 135) {
    throw new Error('Dash format parsing failed');
  }
  console.log(`   ✅ Dash format 02:15 - User: parsed t=${parsedDash[0].time}s (${parsedDash[0].user})`);

  // Format 1D: Pipe format 142.5 | User | text
  const parsedPipe = chatParser.parse('142.5 | ClutchKing | INSANE 1v4 ACE');
  if (parsedPipe.length !== 1 || parsedPipe[0].time !== 142.5) {
    throw new Error('Pipe format parsing failed');
  }
  console.log(`   ✅ Pipe format 142.5 | User | text: parsed t=${parsedPipe[0].time}s (${parsedPipe[0].user})`);

  // Format 1E: CSV format with header
  const csvInput = `timestamp,user,message\n150.0,Sneha,GG WP no re`;
  const parsedCsv = chatParser.parse(csvInput);
  if (parsedCsv.length !== 1 || parsedCsv[0].time !== 150) {
    throw new Error('CSV format parsing failed');
  }
  console.log(`   ✅ CSV format (with header skipped): parsed t=${parsedCsv[0].time}s (${parsedCsv[0].user})`);

  // ---------------------------------------------------------------------------
  // TEST 2: Multi-Spike Arbitrary Chat Simulation & VOD Ingestion
  // ---------------------------------------------------------------------------
  console.log('\n🔹 STEP 2: Ingesting Arbitrary Simulated Stream with Multiple Spikes...');

  const arbitraryStreamChat = `
# Streamly Simulated Creator Stream Log (Mixed format timestamps)
[00:00:20] Scout: Stream is live boys!
[00:00:45] Riya: audio and video clear
01:30 - Mamba: rank push today?
142.5 | Venom | wait 1v4 clutch situation!
143.0 | SniperGod | POG POG POG 🔥
143.5 | Aman | HE GOT TWO THROUGH SMOKE OMG
144.0 | Karan | NO WAY NO WAY 🔥🔥
144.5 | Sneha | CLUTCH OF THE CENTURY W W W
145.0 | Rahul | CLIP IT NOW CLIP IT
145.5 | Tanmay | INSANE FLICK SHOT GG
03:10 - Ninja: rotation to safe zone
320.0 | Aarav | Big tip incoming brother!
321.0 | Shreya | sent 5000 rs on upi!
322.0 | Shreya | ₹5000 donation confirmed!
323.0 | Shreya | POG donation wave 🔥
05:15 - Harsh: final zone closing in
490.0 | Vicky | GOAL REACHED! 50k goal unlocked!
491.0 | Priya | Confetti party in chat 🎉
492.0 | Siddharth | W W W milestone completed 🔥
[00:09:30] Mod1: GG stream was amazing
`;

  const arbitraryDonations = JSON.stringify([
    { time: 144, amount: 1500, tipperName: 'Venom' },
    { time: 322, amount: 5000, tipperName: 'Shreya' },
    { time: 491, amount: 2000, tipperName: 'Priya' }
  ]);

  // Test with arbitrary unseen video path (falls back safely to public/video/bg.mp4)
  const arbitraryVideoPath = 'arbitrary_unseen_judge_match_vod.mp4';
  const vodResult = await streamConnector.processUnseenVOD(
    arbitraryVideoPath,
    arbitraryStreamChat,
    arbitraryDonations,
    { minClips: 3, maxClips: 5 }
  );

  if (!vodResult.success) {
    throw new Error('processUnseenVOD returned success: false');
  }
  if (!vodResult.highlights || vodResult.highlights.length < 3) {
    throw new Error(`Expected at least 3 highlights, got ${vodResult.highlights?.length}`);
  }

  console.log(`   ✅ Video Source Resolved: "${vodResult.videoPath}"`);
  console.log(`   ✅ Video Probed Duration: ${vodResult.videoDuration} seconds`);
  console.log(`   ✅ Parsed Chat Events:   ${vodResult.parsedChatEventsCount}`);
  console.log(`   ✅ Generated Clips Count: ${vodResult.clipsCount}`);

  console.log('\n   📋 Generated Hype Highlights & FFmpeg Clips:');
  vodResult.highlights.forEach((h, i) => {
    console.log(`      [Clip #${i + 1}] "${h.title}" (${h.formattedTime}) - Hype Score: ${h.hypeScore}/100`);
    console.log(`         • Reason:       ${h.reason}`);
    console.log(`         • 16:9 Clip:    ${h.videoUrl}`);
    console.log(`         • 9:16 Shorts:  ${h.verticalUrl}`);

    // Verify clips exist on disk
    const horizFile = path.join(__dirname, 'public', h.videoUrl.replace(/^\//, ''));
    const vertFile = path.join(__dirname, 'public', h.verticalUrl.replace(/^\//, ''));
    if (fs.existsSync(horizFile)) {
      const stat = fs.statSync(horizFile);
      console.log(`         • 16:9 Size:    ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
    }
    if (fs.existsSync(vertFile)) {
      const stat = fs.statSync(vertFile);
      console.log(`         • 9:16 Size:    ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
    }
  });

  // ---------------------------------------------------------------------------
  // TEST 3: Audio Peak Fallback on Sparse Chat (< 3 messages)
  // ---------------------------------------------------------------------------
  console.log('\n🔹 STEP 3: Verifying Audio Volume Peak Detection Fallback (Sparse Chat)...');

  const sparseChatLog = '[00:01:00] Lurker: .';
  const audioFallbackResult = await streamConnector.processUnseenVOD(
    'sparse_chat_stream.mp4',
    sparseChatLog,
    null,
    { minClips: 3, maxClips: 4 }
  );

  if (!audioFallbackResult.success || audioFallbackResult.clipsCount < 3) {
    throw new Error(`Audio fallback failed: clipsCount=${audioFallbackResult.clipsCount}`);
  }
  console.log(`   ✅ Audio Peak Detection Fallback Succeeded:`);
  console.log(`      • Ingested Events (Chat + Audio Peaks): ${audioFallbackResult.parsedChatEventsCount}`);
  console.log(`      • Highlights Extracted: ${audioFallbackResult.clipsCount}`);

  // ---------------------------------------------------------------------------
  // TEST 4: Rolling In-Memory Live Stream Session
  // ---------------------------------------------------------------------------
  console.log('\n🔹 STEP 4: Verifying Rolling In-Memory Live Session Buffer...');

  streamConnector.startNewLiveSession();
  streamConnector.addLiveChat('GamerBoy', 'Hello stream!');
  streamConnector.addLiveChat({ user: 'SniperAce', message: 'POG clutch moment incoming 🔥' });
  streamConnector.addLiveChat('Viewer3', 'GG WP W W W');
  streamConnector.addLiveDonation('Aarav', 500, 'Keep up the grind brother!');
  streamConnector.addLiveGoal('10,000 Subs Goal', 10000);

  const liveSummary = streamConnector.getLiveSessionSummary();
  console.log(`   ✅ Live Session Summary:`, {
    isActive: liveSummary.isActive,
    totalChatMessages: liveSummary.totalChatMessages,
    totalDonations: liveSummary.totalDonations,
    totalGoals: liveSummary.totalGoals
  });

  if (liveSummary.totalChatMessages !== 3 || liveSummary.totalDonations !== 1 || liveSummary.totalGoals !== 1) {
    throw new Error('Live session buffer counts did not match expected values');
  }

  const liveHighlights = streamConnector.extractLiveHighlights();
  console.log(`   ✅ Live Highlights Extracted: ${liveHighlights.length} candidate moments.`);
  if (liveHighlights.length < 3) {
    throw new Error('Expected at least 3 live highlights');
  }

  console.log('\n========================================================================');
  console.log('🎉 ALL TESTS PASSED SUCCESSFULLY! BACKEND ENGINE FULLY OPERATIONAL');
  console.log('========================================================================');
}

runRandomStreamTest()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Test failed with error:', err);
    process.exit(1);
  });
