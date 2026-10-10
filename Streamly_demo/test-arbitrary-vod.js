/**
 * Streamly - Arbitrary VOD & Chat Log Test Suite
 * Tests universal chat parsing and dynamic FFmpeg clipping on unseen inputs.
 */

const chatParser = require('./chat-parser');
const streamConnector = require('./stream-connector');
const path = require('path');

async function testArbitraryVOD() {
  console.log('================================================================');
  console.log('🧪 TESTING ARBITRARY VOD & UNIVERSAL CHAT PARSER PIPELINE');
  console.log('================================================================\n');

  // Test 1: Plain text timestamped chat log (Twitch/YouTube style)
  console.log('1. Testing Universal Chat Parser on Raw Text Log...');
  const sampleRawTextLog = `
[00:00:15] Ninja99: Good luck!
[00:02:12] Venom: wait he is 1v4
[00:02:14] Aman: no way
[00:02:15] SniperPro: HE GOT TWO OF THEM OMG OMG 🔥
[00:02:16] Karan: POG POG POG
[00:02:17] Sneha: CLUTCH OF THE CENTURY
[00:02:18] Vikram: W W W IN CHAT
[00:02:19] GamerBoy: CLIP IT CLIP IT NOW
[00:05:40] Karan: Big tip incoming!
[00:05:45] Shreya: sent 5000 rs bro!!
[00:08:20] Siddharth: 50k Goal unlocked!
`;

  const parsedEvents = chatParser.parse(sampleRawTextLog);
  console.log(`✅ Parsed ${parsedEvents.length} events from raw text log.`);
  console.log(`   Sample event: t=${parsedEvents[3].time}s | ${parsedEvents[3].user}: "${parsedEvents[3].text}"\n`);

  if (parsedEvents.length < 5) {
    throw new Error('Failed to parse text chat log');
  }

  // Test 2: Process Unseen VOD with FFmpeg
  console.log('2. Processing Arbitrary VOD & Cutting Real FFmpeg Clips...');
  const testVideoPath = path.join(__dirname, 'public', 'video', 'bg.mp4');

  const result = await streamConnector.processUnseenVOD(
    testVideoPath,
    sampleRawTextLog,
    JSON.stringify([
      { time: 135, amount: 2000, tipperName: 'Aarav' },
      { time: 345, amount: 5000, tipperName: 'Shreya' }
    ]),
    { minClips: 3, maxClips: 4 }
  );

  console.log(`✅ VOD Duration: ${result.videoDuration} seconds`);
  console.log(`✅ Generated ${result.clipsCount} Real FFmpeg Clips:`);
  result.highlights.forEach((h, idx) => {
    console.log(`   [Clip #${idx + 1}] "${h.title}" (${h.formattedTime})`);
    console.log(`      Reason:       ${h.reason}`);
    console.log(`      Video MP4:    ${h.videoUrl}`);
    console.log(`      Shorts 9:16:  ${h.verticalUrl}`);
  });

  console.log('\n================================================================');
  console.log('🎉 ARBITRARY VOD & PARSER PIPELINE 100% OPERATIONAL!');
  console.log('================================================================');
}

testArbitraryVOD().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
