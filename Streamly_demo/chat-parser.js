/**
 * Streamly - Universal Multi-Format Chat Log Parser
 * Parses arbitrary chat logs provided by judges or streamers:
 * - JSON arrays: [{ time/timestamp/offset: 120, user/author: "...", text/message: "..." }]
 * - Plain text timestamped logs:
 *     [00:02:15] Username: PogChamp
 *     02:15 - Username: OMG WHAT A CLUTCH 🔥
 *     142.5 | Username | GG
 * - CSV format: timestamp,author,message
 */

class UniversalChatParser {
  /**
   * Helper: Parse string timestamp ("02:15", "01:24:30", "142.5", ISO, or Unix epoch) into relative seconds
   */
  parseTimestampToSeconds(tsStr, baselineDate = null) {
    if (typeof tsStr === 'number') {
      if (tsStr > 1e11 && baselineDate) {
        const base = typeof baselineDate === 'number' ? baselineDate : baselineDate.getTime();
        return Math.max(0, (tsStr - base) / 1000);
      }
      if (tsStr > 1e9 && baselineDate) {
        const base = typeof baselineDate === 'number' ? baselineDate : (baselineDate.getTime() / 1000);
        return Math.max(0, tsStr - base);
      }
      return tsStr;
    }
    if (!tsStr) return 0;

    const str = tsStr.toString().trim();

    // Pure number in seconds or float
    if (/^\d+(\.\d+)?$/.test(str)) {
      const val = parseFloat(str);
      if (val > 1e11 && baselineDate) {
        const base = typeof baselineDate === 'number' ? baselineDate : baselineDate.getTime();
        return Math.max(0, (val - base) / 1000);
      }
      if (val > 1e9 && baselineDate) {
        const base = typeof baselineDate === 'number' ? baselineDate : (baselineDate.getTime() / 1000);
        return Math.max(0, val - base);
      }
      return val;
    }

    // HH:MM:SS or MM:SS or H:MM:SS (including fractional seconds like 02:15.5)
    const parts = str.split(':').map(Number);
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return parts[0] * 60 + parts[1];
    } else if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }

    // ISO timestamp (e.g. 2026-10-10T12:05:30Z or 2026-10-10 12:05:30)
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      if (baselineDate) {
        const base = typeof baselineDate === 'number' ? baselineDate : baselineDate.getTime();
        return Math.max(0, (d.getTime() - base) / 1000);
      }
      return 0;
    }

    return 0;
  }

  /**
   * Parse arbitrary chat log content (JSON string, JS array, raw text, or CSV)
   */
  parse(rawContent) {
    if (!rawContent) return [];

    // 1. Try parsing as JSON first
    if (typeof rawContent === 'object' && Array.isArray(rawContent)) {
      return this.normalizeJsonEvents(rawContent);
    }

    if (typeof rawContent === 'string') {
      const trimmed = rawContent.trim();
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed);
          const arr = Array.isArray(parsed) 
            ? parsed 
            : (parsed.chatEvents || parsed.messages || parsed.comments || parsed.events || parsed.data || []);
          if (Array.isArray(arr) && arr.length > 0) {
            return this.normalizeJsonEvents(arr);
          }
        } catch (e) {
          // Fall through to text parsing
        }
      }

      // 2. Parse line by line (Text / CSV)
      return this.parseTextLines(trimmed);
    }

    return [];
  }

  /**
   * Normalize an array of JSON chat event objects
   */
  normalizeJsonEvents(events) {
    // Detect if timestamps are absolute ISO dates or Unix epoch to compute relative baseline
    let firstIsoDate = null;
    let minEpoch = null;

    for (const e of events) {
      const ts = e.time ?? e.timestamp ?? e.offset ?? e.created_at ?? e.date ?? e.ts;
      if (typeof ts === 'number') {
        if (ts > 1e9) {
          if (minEpoch === null || ts < minEpoch) minEpoch = ts;
        }
      } else if (typeof ts === 'string') {
        const trimmed = ts.trim();
        if (/^\d+(\.\d+)?$/.test(trimmed)) {
          const num = parseFloat(trimmed);
          if (num > 1e9 && (minEpoch === null || num < minEpoch)) minEpoch = num;
        } else {
          const d = new Date(trimmed);
          if (!isNaN(d.getTime())) {
            if (!firstIsoDate || d < firstIsoDate) firstIsoDate = d;
          }
        }
      }
    }

    const baseline = firstIsoDate || (minEpoch !== null ? minEpoch : null);

    return events.map(e => {
      const rawTime = e.time ?? e.timestamp ?? e.offset ?? e.created_at ?? e.date ?? e.ts ?? 0;
      const timeInSec = this.parseTimestampToSeconds(rawTime, baseline);
      const user = e.user || e.author || e.username || e.name || e.sender || e.channel || 'Viewer';
      const text = e.text || e.message || e.comment || e.content || e.msg || e.body || '';
      return {
        time: Math.round(timeInSec * 10) / 10,
        user: String(user).trim(),
        text: String(text).trim()
      };
    }).filter(e => e.text.length > 0);
  }

  /**
   * Helper: Split a single CSV line with quote awareness
   */
  splitCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  }

  /**
   * Parse text line formats:
   * - [00:02:15] Username: Message
   * - 02:15 - Username: Message
   * - 142.5 | Username | Message
   * - 02:15 Username: Message
   * - CSV format: timestamp,author,message (with optional quotes)
   */
  parseTextLines(text) {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const events = [];

    // Scan for ISO timestamps to establish baseline
    let firstIsoDate = null;
    const isoDetector = /([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:\.[0-9]+)?Z?)/;
    for (const line of lines) {
      const m = line.match(isoDetector);
      if (m) {
        const d = new Date(m[1]);
        if (!isNaN(d.getTime())) {
          if (!firstIsoDate || d < firstIsoDate) firstIsoDate = d;
        }
      }
    }

    // Regex patterns
    const bracketPattern = /^\[([^\]]+)\]\s*([^:]+?):\s*(.*)$/;
    const dashPattern = /^([0-9:.]+|[0-9T:.\-+Z]+)\s*[-–—]\s*([^:]+?):\s*(.*)$/;
    const pipePattern = /^([0-9:.]+|[0-9T:.\-+Z]+)\s*\|\s*([^|]+?)\s*\|\s*(.*)$/;
    const colonPattern = /^([0-9:.]+|[0-9T:.\-+Z]+)\s+([^:]+?):\s*(.*)$/;

    for (const line of lines) {
      // 1. Bracket format: [00:02:15] User: text
      let match = line.match(bracketPattern);
      if (match) {
        const timeSec = this.parseTimestampToSeconds(match[1], firstIsoDate);
        events.push({
          time: Math.round(timeSec * 10) / 10,
          user: match[2].trim(),
          text: match[3].trim()
        });
        continue;
      }

      // 2. Pipe format: 142.5 | User | text
      match = line.match(pipePattern);
      if (match) {
        const timeSec = this.parseTimestampToSeconds(match[1], firstIsoDate);
        events.push({
          time: Math.round(timeSec * 10) / 10,
          user: match[2].trim(),
          text: match[3].trim()
        });
        continue;
      }

      // 3. Dash format: 02:15 - User: text
      match = line.match(dashPattern);
      if (match) {
        const timeSec = this.parseTimestampToSeconds(match[1], firstIsoDate);
        events.push({
          time: Math.round(timeSec * 10) / 10,
          user: match[2].trim(),
          text: match[3].trim()
        });
        continue;
      }

      // 4. Colon space format: 02:15 User: text
      match = line.match(colonPattern);
      if (match) {
        const timeSec = this.parseTimestampToSeconds(match[1], firstIsoDate);
        events.push({
          time: Math.round(timeSec * 10) / 10,
          user: match[2].trim(),
          text: match[3].trim()
        });
        continue;
      }

      // 5. CSV format: timestamp,author,message
      if (line.includes(',')) {
        const parts = this.splitCsvLine(line);
        if (parts.length >= 3) {
          const rawTime = parts[0].replace(/^["']|["']$/g, '').trim();
          // Check if header row
          const lowerTime = rawTime.toLowerCase();
          if (lowerTime === 'timestamp' || lowerTime === 'time' || lowerTime === 'offset' || lowerTime === 'created_at') {
            continue;
          }
          const user = parts[1].replace(/^["']|["']$/g, '').trim();
          const msg = parts.slice(2).join(',').replace(/^["']|["']$/g, '').trim();
          const timeSec = this.parseTimestampToSeconds(rawTime, firstIsoDate);
          if (msg.length > 0) {
            events.push({
              time: Math.round(timeSec * 10) / 10,
              user: user || 'Viewer',
              text: msg
            });
            continue;
          }
        }
      }
    }

    return events;
  }
}

module.exports = new UniversalChatParser();
