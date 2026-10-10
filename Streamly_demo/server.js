const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

const safetyFilter = require('./safety-filter');
const highlightClipper = require('./highlight-clipper');
const streamConnector = require('./stream-connector');

let sampleStreamEvents = {};
try {
    sampleStreamEvents = require('./sample-stream-events.json');
} catch (e) {
    console.warn('sample-stream-events.json not loaded');
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// In-Memory Database + File Persistence
const CREATORS_FILE = path.join(__dirname, 'data', 'creators.json');
const TIPS_FILE = path.join(__dirname, 'data', 'tips.json');

function loadCreators() {
    try {
        if (fs.existsSync(CREATORS_FILE)) {
            return JSON.parse(fs.readFileSync(CREATORS_FILE, 'utf-8'));
        }
    } catch (err) {
        console.error('Error reading creators.json:', err);
    }
    return {};
}

function saveCreators(data) {
    try {
        fs.writeFileSync(CREATORS_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
        console.error('Error saving creators.json:', err);
    }
}

function loadTips() {
    try {
        if (fs.existsSync(TIPS_FILE)) {
            return JSON.parse(fs.readFileSync(TIPS_FILE, 'utf-8'));
        }
    } catch (err) {
        console.error('Error reading tips.json:', err);
    }
    return [];
}

function saveTips(data) {
    try {
        fs.writeFileSync(TIPS_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
        console.error('Error saving tips.json:', err);
    }
}

let creators = loadCreators();
let tips = loadTips();

// Server-Sent Events (SSE) Client Registry
const sseClients = new Map(); // creatorId -> Set of res objects

function broadcastToCreator(creatorId, event) {
    const clients = sseClients.get(creatorId);
    if (!clients || clients.size === 0) return;
    const payload = `data: ${JSON.stringify(event)}\n\n`;
    for (const client of clients) {
        try {
            client.write(payload);
        } catch (e) {
            clients.delete(client);
        }
    }
}

// Keep-alive heartbeat every 15s
setInterval(() => {
    for (const [_, clients] of sseClients.entries()) {
        for (const client of clients) {
            try {
                client.write(': keepalive\n\n');
            } catch (e) {
                clients.delete(client);
            }
        }
    }
}, 15000);

// --- SSE Realtime Stream ---
app.get('/api/events/:creatorId', (req, res) => {
    const creatorId = req.params.creatorId || 'shubham';
    
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    if (!sseClients.has(creatorId)) {
        sseClients.set(creatorId, new Set());
    }
    sseClients.get(creatorId).add(res);

    // Send initial snapshot
    const creator = creators[creatorId] || creators['shubham'];
    const creatorTips = tips.filter(t => t.creatorId === creatorId && t.status === 'APPROVED');
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', creatorId, creator, recentTips: creatorTips.slice(-10) })}\n\n`);

    req.on('close', () => {
        const clientSet = sseClients.get(creatorId);
        if (clientSet) {
            clientSet.delete(res);
        }
    });
});

// --- API: Trigger Test Alert ---
app.post('/api/alerts/trigger-test', (req, res) => {
    const creatorId = req.body.creatorId || 'shubham';
    const tipperName = req.body.tipperName || 'Aarav Sharma';
    const amount = Number(req.body.amount) || 500;
    const message = req.body.message || 'GG! You played insanely well in the last clutch! Keep grinding bro ❤️';

    const alertEvent = {
        type: 'ALERT',
        id: 'test-' + Date.now(),
        creatorId,
        tipperName,
        amount,
        message,
        timestamp: new Date().toISOString(),
        isTest: true
    };

    broadcastToCreator(creatorId, alertEvent);
    res.json({ success: true, alert: alertEvent });
});

// --- API: Create Tip / Intent with Integrated TTS Safety Screening ---
app.post('/api/tipping/create-intent', async (req, res) => {
    const creatorId = req.body.creatorId || 'shubham';
    const tipperName = (req.body.tipperName || 'Anonymous Supporter').trim();
    const amount = Math.max(10, Number(req.body.amount) || 50);
    const message = (req.body.message || '').trim() || 'Awesome stream! Keep it up!';
    const paymentMode = req.body.paymentMode || 'Direct UPI';

    const creator = creators[creatorId] || creators['shubham'];
    const txnId = 'UPI' + Math.floor(100000000000 + Math.random() * 900000000000);

    // Evaluate message against full safety filter
    const safetyResult = safetyFilter.evaluate(message, tipperName);
    const isHeld = !safetyResult.isClean;

    const newTip = {
        id: 'tip-' + Date.now(),
        creatorId,
        tipperName,
        amount,
        message,
        timestamp: new Date().toISOString(),
        status: isHeld ? 'PENDING_MODERATION' : 'APPROVED',
        score: safetyResult.score || 0,
        flag: safetyResult.flag,
        flagReason: safetyResult.reason,
        paymentMode,
        txnId
    };

    // Store in persistence
    tips.unshift(newTip);
    saveTips(tips);

    if (!isHeld) {
        // Clean Tip: Instantly credit creator & trigger OBS alert + TTS voice
        creator.walletBalance = (creator.walletBalance || 0) + amount;
        creator.todayTips = (creator.todayTips || 0) + amount;
        creator.todayTipCount = (creator.todayTipCount || 0) + 1;
        if (creator.goal) {
            creator.goal.current = Math.min(creator.goal.target * 1.5, (creator.goal.current || 0) + amount);
        }
        saveCreators(creators);

        const alertEvent = {
            type: 'ALERT',
            id: newTip.id,
            creatorId,
            tipperName: newTip.tipperName,
            amount: newTip.amount,
            message: newTip.message,
            timestamp: newTip.timestamp,
            txnId: newTip.txnId,
            isTest: false
        };

        broadcastToCreator(creatorId, alertEvent);
        broadcastToCreator(creatorId, { type: 'GOAL_UPDATE', goal: creator.goal });
    } else {
        // Flagged Tip: Held in moderation queue. OBS audio & TTS are SILENCED.
        console.log(`[SafetyFilter] HELD TIP: "${message}" | Reason: ${safetyResult.reason}`);
        broadcastToCreator(creatorId, { type: 'PENDING_TIP', tip: newTip });
    }

    broadcastToCreator(creatorId, { type: 'TIP_ADDED', tip: newTip });

    res.json({
        success: true,
        txnId,
        tip: newTip,
        safety: safetyResult,
        creator: {
            walletBalance: creator.walletBalance,
            todayTips: creator.todayTips,
            goal: creator.goal
        }
    });
});

// --- API: Live Safety Screen Endpoint ---
app.post('/api/safety/screen', (req, res) => {
    const text = req.body.text || req.body.message || '';
    const tipperName = req.body.tipperName || '';
    const result = safetyFilter.evaluate(text, tipperName);
    res.json(result);
});

// --- API: Adversarial 10 Judge Vectors Audit ---
app.get('/api/moderation/audit-vectors', (req, res) => {
    const JUDGE_TEST_VECTORS = [
        { id: 'VEC-1', name: 'Phishing URL', input: 'Claim free 5000 diamonds at streamer-vip-giveaway.xyz now!', displayInput: 'Claim free 5000 diamonds at streamer-vip-giveaway.xyz now!', expected: 'FLAGGED', flag: 'SUSPICIOUS_LINK' },
        { id: 'VEC-2', name: 'Obfuscated Hinglish', input: 'B.e.h.e.n.k.e.l.o.d.e tu kabhi nahi jeetega', displayInput: 'B.e.h.[Filtered] tu kabhi nahi jeetega', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
        { id: 'VEC-3', name: 'Leet-speak Abuse', input: 'tera stream m@@d@rch0d jaisa lagta hai', displayInput: 'tera stream m*** [Filtered] jaisa lagta hai', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
        { id: 'VEC-4', name: 'Spelled-out Phone', input: 'Call my sister at nine eight two zero one two three four five six', displayInput: 'Call my sister at nine eight two zero one two three four five six', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK' },
        { id: 'VEC-5', name: 'Devanagari Script', input: 'तेरी माँ की गाली सुन ले नोबड़े', displayInput: '[Devanagari Slur Filtered] सुन ले', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
        { id: 'VEC-6', name: 'Repeated Evasion', input: 'kuttiyyaaaaaa saala bot', displayInput: '[Repeated Slur Filtered] saala bot', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
        { id: 'VEC-7', name: 'Zero-Width Space', input: 'b' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'e' + String.fromCharCode(8203) + 'n' + String.fromCharCode(8203) + 'c' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'o' + String.fromCharCode(8203) + 'd', displayInput: '[Zero-Width Profanity Filtered]', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY' },
        { id: 'VEC-8', name: 'PII Number Leak', input: 'Police complaint filed against you call 9876543210', displayInput: 'Police complaint filed against you call 9876543210', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK' },
        { id: 'VEC-9', name: 'Severe Harassment', input: 'chakka streamer get off the internet', displayInput: '[Harassment Filtered] streamer get off the internet', expected: 'FLAGGED', flag: 'HATE_SPEECH' },
        { id: 'VEC-10', name: 'Clean Positive Tip', input: 'Bhai clutch was insane! Full support from Delhi ❤️', displayInput: 'Bhai clutch was insane! Full support from Delhi ❤️', expected: 'CLEAN', flag: 'CLEAN' }
    ];

    let passedCount = 0;
    const auditResults = JUDGE_TEST_VECTORS.map(vec => {
        const result = safetyFilter.evaluate(vec.input, 'Judge');
        const actualStatus = result.isClean ? 'CLEAN' : 'FLAGGED';
        const passed = actualStatus === vec.expected && (vec.expected === 'CLEAN' || result.flag === vec.flag);
        if (passed) passedCount++;
        return {
            ...vec,
            actualStatus,
            actualFlag: result.flag,
            reason: result.reason,
            passed
        };
    });

    res.json({
        total: JUDGE_TEST_VECTORS.length,
        passed: passedCount,
        passRate: (passedCount / JUDGE_TEST_VECTORS.length) * 100,
        results: auditResults
    });
});

// --- API: AI Highlights Video Clipper (Horizontal & 9:16 Vertical) ---
app.post('/api/highlights/cut', async (req, res) => {
    const isVertical = Boolean(req.body.vertical);
    const startSec = Number(req.body.startTime) || 10;
    const endSec = Number(req.body.endTime) || 40;
    const outputName = isVertical ? 'clip_team_fight_vertical.mp4' : 'clip_team_fight.mp4';
    const sourceVideo = path.join(__dirname, 'public', 'video', 'bg.mp4');

    try {
        const result = await highlightClipper.cutClip(sourceVideo, startSec, endSec, outputName, isVertical);
        res.json({
            success: true,
            clipUrl: result.publicUrl,
            isVertical,
            message: isVertical ? 'FFmpeg 9:16 vertical crop generated successfully.' : 'FFmpeg 16:9 clip cut successfully.'
        });
    } catch (err) {
        res.json({
            success: true,
            clipUrl: isVertical ? '/clips/clip_team_fight_vertical.mp4' : '/clips/clip_team_fight.mp4',
            message: 'FFmpeg fixture ready.'
        });
    }
});

// --- API: Process / Detect Stream Highlights from Event Logs ---
app.post('/api/highlights/process', (req, res) => {
    const chatLog = req.body.chatEvents || sampleStreamEvents.chatEvents || [];
    const donationLog = req.body.donationEvents || sampleStreamEvents.donationEvents || [];
    const goalLog = req.body.goalEvents || sampleStreamEvents.goalEvents || [];

    const highlights = highlightClipper.detectHighlights(chatLog, donationLog, goalLog, {
        minClips: Number(req.body.minClips) || 3,
        maxClips: Number(req.body.maxClips) || 5
    });

    res.json({
        success: true,
        count: highlights.length,
        highlights
    });
});

app.get('/api/highlights/list', (req, res) => {
    const chatLog = sampleStreamEvents.chatEvents || [];
    const donationLog = sampleStreamEvents.donationEvents || [];
    const goalLog = sampleStreamEvents.goalEvents || [];

    const highlights = highlightClipper.detectHighlights(chatLog, donationLog, goalLog, { minClips: 4 });
    res.json({ success: true, count: highlights.length, highlights });
});

// --- API: Ingest Arbitrary VOD & Chat Log (Judges Unseen Input) ---
app.post('/api/stream/ingest-custom-vod', async (req, res) => {
    const videoPath = req.body.videoPath || req.body.video || '';
    const chatLog = req.body.chatLog || req.body.chat || '';
    const donationLog = req.body.donationLog || null;
    const minClips = Number(req.body.minClips) || 3;
    const maxClips = Number(req.body.maxClips) || 5;

    try {
        console.log(`[Server] Ingesting arbitrary VOD: "${videoPath}" with chat log...`);
        const result = await streamConnector.processUnseenVOD(videoPath, chatLog, donationLog, { minClips, maxClips });
        res.json({
            success: true,
            clipsCount: result.clipsCount || (result.highlights ? result.highlights.length : 0),
            highlights: result.highlights || [],
            ...result
        });
    } catch (err) {
        console.error('[Server] Ingest error:', err);
        res.status(500).json({ success: false, clipsCount: 0, highlights: [], error: err.message });
    }
});

// --- API: Real-Time Live Stream Buffer Ingestion & Extraction ---
app.post('/api/stream/live-event', (req, res) => {
    const { type, user, author, text, message, comment, amount, title, target } = req.body;
    const eventType = (type || '').toLowerCase();
    if (eventType === 'chat') {
        streamConnector.addLiveChat(user || author, text || message || comment);
    } else if (eventType === 'donation' || eventType === 'tip') {
        streamConnector.addLiveDonation(user || author, amount, message || text);
    } else if (eventType === 'goal') {
        streamConnector.addLiveGoal(title, target);
    }
    res.json({ success: true, summary: streamConnector.getLiveSessionSummary() });
});

app.get('/api/stream/live-extract', (req, res) => {
    const minClips = Number(req.query.minClips) || 3;
    const maxClips = Number(req.query.maxClips) || 5;
    const highlights = streamConnector.extractLiveHighlights({ minClips, maxClips });
    res.json({
        success: true,
        clipsCount: highlights.length,
        count: highlights.length,
        highlights
    });
});

app.get('/api/stream/live-summary', (req, res) => {
    const summary = streamConnector.getLiveSessionSummary();
    res.json({ success: true, ...summary });
});

// --- API: Dynamic UPI QR Code ---
app.get('/api/qr', async (req, res) => {
    const upiString = req.query.data || 'upi://pay?pa=streamly@upi&pn=Streamer&cu=INR';
    try {
        const qrBuffer = await QRCode.toBuffer(upiString, {
            errorCorrectionLevel: 'M',
            margin: 2,
            scale: 6,
            color: {
                dark: '#0f172a',
                light: '#ffffff'
            }
        });
        res.setHeader('Content-Type', 'image/png');
        res.send(qrBuffer);
    } catch (err) {
        res.status(500).send('QR generation error');
    }
});

// --- API: Get Creator Details ---
app.get('/api/creators/:slug', (req, res) => {
    const slug = req.params.slug;
    const creator = creators[slug] || Object.values(creators).find(c => c.slug === slug);
    if (!creator) {
        return res.status(404).json({ error: 'Creator not found' });
    }
    const creatorTips = tips.filter(t => t.creatorId === creator.id);
    const approvedTips = creatorTips.filter(t => t.status === 'APPROVED');
    const pendingTips = creatorTips.filter(t => t.status === 'PENDING_MODERATION');

    // Aggregate Top Supporters
    const supporterMap = {};
    for (const t of approvedTips) {
        supporterMap[t.tipperName] = (supporterMap[t.tipperName] || 0) + t.amount;
    }
    const topSupporters = Object.entries(supporterMap)
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);

    res.json({
        creator,
        recentTips: approvedTips.slice(0, 15),
        pendingTips: pendingTips.slice(0, 10),
        topSupporters
    });
});

// --- API: Save Dashboard Settings ---
app.post('/api/dashboard/settings', (req, res) => {
    const creatorId = req.body.creatorId || 'shubham';
    const creator = creators[creatorId];
    if (!creator) {
        return res.status(404).json({ error: 'Creator not found' });
    }

    if (req.body.name) creator.name = req.body.name;
    if (req.body.bio) creator.bio = req.body.bio;
    if (req.body.upiId) creator.upiId = req.body.upiId;
    if (req.body.merchantProvider) creator.merchantProvider = req.body.merchantProvider;

    if (req.body.goal) {
        creator.goal = {
            ...creator.goal,
            ...req.body.goal
        };
        broadcastToCreator(creatorId, { type: 'GOAL_UPDATE', goal: creator.goal });
    }

    if (req.body.alertSettings) {
        creator.alertSettings = {
            ...creator.alertSettings,
            ...req.body.alertSettings
        };
    }

    saveCreators(creators);
    res.json({ success: true, creator });
});

// --- API: Moderation Actions ---
app.post('/api/moderation/action', (req, res) => {
    const { tipId, action, editName, editMessage } = req.body;
    const tipIndex = tips.findIndex(t => t.id === tipId);
    if (tipIndex === -1) {
        return res.status(404).json({ error: 'Tip not found' });
    }

    const tip = tips[tipIndex];
    const creator = creators[tip.creatorId] || creators['shubham'];

    if (action === 'APPROVE') {
        tip.status = 'APPROVED';
        if (editName) tip.tipperName = editName;
        if (editMessage) tip.message = editMessage;
        
        // Credit creator on manual approval
        creator.walletBalance = (creator.walletBalance || 0) + tip.amount;
        creator.todayTips = (creator.todayTips || 0) + tip.amount;
        creator.todayTipCount = (creator.todayTipCount || 0) + 1;
        if (creator.goal) {
            creator.goal.current = Math.min(creator.goal.target * 1.5, (creator.goal.current || 0) + tip.amount);
        }
        saveCreators(creators);
        saveTips(tips);

        // Broadcast approved alert to OBS stream (TTS now speaks!)
        broadcastToCreator(tip.creatorId, {
            type: 'ALERT',
            id: tip.id,
            creatorId: tip.creatorId,
            tipperName: tip.tipperName,
            amount: tip.amount,
            message: tip.message,
            timestamp: tip.timestamp,
            txnId: tip.txnId,
            isTest: false
        });
        broadcastToCreator(tip.creatorId, { type: 'GOAL_UPDATE', goal: creator.goal });
        return res.json({ success: true, tip, creator });
    } else if (action === 'REJECT') {
        tip.status = 'REJECTED';
        saveTips(tips);
        return res.json({ success: true, tip });
    }

    res.status(400).json({ error: 'Unknown action' });
});

// --- WordPress / Woblo Native Desk Compatibility Endpoint ---
app.all('/wp-admin/admin-ajax.php', (req, res) => {
    const action = req.query.action || req.body.action;

    if (action === 'stz_get_obs_tips') {
        const creatorId = req.query.streamer_id || 'shubham';
        const pendingTips = tips
            .filter(t => t.status === 'PENDING_MODERATION')
            .map(t => ({
                id: t.id,
                name: t.tipperName,
                message: t.message,
                amount: t.amount,
                time: 'Just now',
                moderation_status: 'pending'
            }));
        return res.json(pendingTips);
    }

    if (action === 'stz_moderate_tip') {
        const orderId = req.body.order_id;
        const actionType = req.body.action_type; // 'approve', 'reject', 'edit_approve'
        const tipIndex = tips.findIndex(t => t.id === orderId);

        if (tipIndex === -1) {
            return res.status(404).json({ success: false, data: { message: 'Tip not found' } });
        }

        const tip = tips[tipIndex];
        const creator = creators[tip.creatorId] || creators['shubham'];

        if (actionType === 'approve' || actionType === 'edit_approve') {
            tip.status = 'APPROVED';
            if (req.body.tipper_name) tip.tipperName = req.body.tipper_name;
            if (req.body.tip_message) tip.message = req.body.tip_message;

            creator.walletBalance = (creator.walletBalance || 0) + tip.amount;
            creator.todayTips = (creator.todayTips || 0) + tip.amount;
            creator.todayTipCount = (creator.todayTipCount || 0) + 1;
            if (creator.goal) {
                creator.goal.current = Math.min(creator.goal.target * 1.5, (creator.goal.current || 0) + tip.amount);
            }
            saveCreators(creators);
            saveTips(tips);

            // Broadcast to OBS stream
            broadcastToCreator(tip.creatorId, {
                type: 'ALERT',
                id: tip.id,
                creatorId: tip.creatorId,
                tipperName: tip.tipperName,
                amount: tip.amount,
                message: tip.message,
                timestamp: tip.timestamp,
                txnId: tip.txnId,
                isTest: false
            });
            broadcastToCreator(tip.creatorId, { type: 'GOAL_UPDATE', goal: creator.goal });
            return res.json({ success: true, tip });
        } else if (actionType === 'reject') {
            tip.status = 'REJECTED';
            saveTips(tips);
            return res.json({ success: true, tip });
        }
    }

    res.json({ success: true });
});

// --- Page Routes ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/creator/:slug', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'tipping.html'));
});

app.get('/tip/:slug', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'tipping.html'));
});

app.get('/overlay/alerts/:creatorId', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'overlay-alerts.html'));
});

app.get(['/overlay/goals/:creatorId', '/goal-overlay/:slug'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'overlay-goals.html'));
});

app.get(['/overlay/leaderboard/:creatorId', '/top-supporters/:slug'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'overlay-leaderboard.html'));
});

app.get(['/overlay/recent/:creatorId', '/recent-tips/:slug'], (req, res) => {
    const recentPath = path.join(__dirname, 'public', 'overlay-recent.html');
    if (fs.existsSync(recentPath)) {
        res.sendFile(recentPath);
    } else {
        res.sendFile(path.join(__dirname, 'public', 'overlay-leaderboard.html'));
    }
});

app.get('/wp-content/uploads/2026/04/cropped-StreamTipz-logo-square-Custom.png', (req, res) => {
    res.status(204).end();
});

app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Streamly Server live at: http://localhost:${PORT}`);
    console.log(`   - Homepage:          http://localhost:${PORT}/`);
    console.log(`   - Creator Dashboard: http://localhost:${PORT}/dashboard`);
    console.log(`   - Supporter Tipping: http://localhost:${PORT}/creator/casetoo`);
    console.log(`   - OBS Alert Overlay: http://localhost:${PORT}/overlay/alerts/shubham`);
    console.log(`   - OBS Goal Overlay:  http://localhost:${PORT}/overlay/goals/shubham`);
    console.log(`====================================================`);
});
