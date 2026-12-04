/**
 * ============================================================================
 * SMART IMPORTER: Coordinate-Aware PDF Table Extractor, OCR & Schedule Parser
 * Lock Screen Schedule Maker - React 19 Edition (src/utils/importer.js)
 * Built for 100% accuracy on CLSU Registration Forms (COR), Form 6, and
 * general university schedules (paired slash days/times/rooms, wrapped cells).
 * ============================================================================
 */

const DAY_TOKEN_REGEX =
  /(THURSDAY|THUR|THU|TH|WEDNESDAY|WED|TUESDAY|TUE|MONDAY|MON|FRIDAY|FRI|SATURDAY|SAT|M|T|W|F|S)/gi;

const DAY_MAP = {
  MONDAY: 'MONDAY',
  MON: 'MONDAY',
  M: 'MONDAY',
  TUESDAY: 'TUESDAY',
  TUE: 'TUESDAY',
  T: 'TUESDAY',
  WEDNESDAY: 'WEDNESDAY',
  WED: 'WEDNESDAY',
  W: 'WEDNESDAY',
  THURSDAY: 'THURSDAY',
  THUR: 'THURSDAY',
  THU: 'THURSDAY',
  TH: 'THURSDAY',
  FRIDAY: 'FRIDAY',
  FRI: 'FRIDAY',
  F: 'FRIDAY',
  SATURDAY: 'SATURDAY',
  SAT: 'SATURDAY',
  S: 'SATURDAY',
};

const SINGLE_TIME_REGEX =
  /\d{1,2}:\d{2}\s*(?:AM|PM|A|P)?\s*[-–—]\s*\d{1,2}:\d{2}\s*(?:AM|PM|A|P)?/i;

const TIME_BLOCK_REGEX =
  /(?:(?:\d{1,2}:\d{2}\s*(?:AM|PM|A|P)?\s*[-–—]\s*\d{1,2}:\d{2}\s*(?:AM|PM|A|P)?|TBA)(?:\s*\/\s*(?:\d{1,2}:\d{2}\s*(?:AM|PM|A|P)?\s*[-–—]\s*\d{1,2}:\d{2}\s*(?:AM|PM|A|P)?|TBA))*)/i;

const TRAILING_DAYS_REGEX =
  /(?:^|\s)((?:(?:MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|MON|TUE|WED|THUR|THU|FRI|SAT|MWF|TTH|TH|M|T|W|F|S)_?(?:\s*[\/,&-]\s*|\s*))+)$/i;

const IGNORED_LINE_REGEX =
  /^(?:REPUBLIC OF|CENTRAL LUZON|SCIENCE CITY|OFFICE OF|REGISTRATION FORM|STUDENT ID|NAME:|COLLEGE:|SCHOLARSHIP:|ASSESSMENT OF FEES|TUITION FEE|MISCELLANEOUS|SUBTOTAL|TOTAL ASSESSED|TOTAL AMOUNT|AMOUNT PAID|OR NO|DATE\b|ACA\.\s*OAD|OFFICIALLY\s+ENROLLED|PHP\b|#?\s*SUBJECT\s*CODE)/i;

const FEE_LINE_REGEX =
  /(?:\bPHP\b|\bTUITION\b|\bADMISSIONS\s+FEES\b|\bATHLETIC\s+FEES\b|\bCOMPUTER\s+FEES\b|\bDEVELOPMENT\s+FEES\b|\bENTRANCE\s+FEE\b|\bGUIDANCE\s+FEES\b|\bLABORATORY\s+FEES\b|\bLIBRARY\s+FEE\b|\bMEDICAL\s+AND\s+DENTAL\b|\bREGISTRATION\s+FEE\b|\bSCHOOL\s+ID\b|\bTOTAL\s+UNITS\b|\bTOTAL\s+AMOUNT\b|\bSUBTOTAL\b|\bPRINTED\s+ON\b|\bSTUDENT'?S\s+SIGNATURE\b)/i;

/**
 * Strip diagonal watermark text and extra whitespace
 */
function stripNoise(str) {
  if (!str) return '';
  return str
    .replace(/\bOFFICIALLY\s+ENROLLED\b/gi, '')
    .replace(/\bOFFICIALLY\b/gi, '')
    .replace(/\bENROLLED\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse a day expression into an ordered array of canonical weekday names.
 * Handles CLSU COR formats: "T_/F_", "Th_/F_", "W_/F_", "M_", "T_/Th_", "MWF", "TTH", "M_W_"
 */
export function parseDaysList(str) {
  if (!str) return [];
  const cleaned = str.trim();
  const days = [];

  // Split by explicit separators first (/, comma, &, whitespace)
  const segments = cleaned.split(/[\/,&\s]+/).filter(Boolean);

  for (const seg of segments) {
    const cleanSeg = seg.replace(/_/g, '').replace(/[^A-Za-z]/g, '').toUpperCase();
    if (!cleanSeg) continue;

    if (DAY_MAP[cleanSeg]) {
      days.push(DAY_MAP[cleanSeg]);
      continue;
    }

    // Handle combined tokens like MWF, TTH, MTh, WF
    if (/^(?:TH|M|T|W|F|S)+$/.test(cleanSeg)) {
      const matches = cleanSeg.match(/(TH|M|T|W|F|S)/g) || [];
      matches.forEach((m) => {
        if (DAY_MAP[m]) days.push(DAY_MAP[m]);
      });
      continue;
    }

    // General sequential scan
    const matches = cleanSeg.match(DAY_TOKEN_REGEX) || [];
    matches.forEach((m) => {
      const mapped = DAY_MAP[m.toUpperCase()];
      if (mapped) days.push(mapped);
    });
  }

  return days;
}

/**
 * Backwards-compatible helper returning unique days
 */
export function getDaysFromString(str) {
  return Array.from(new Set(parseDaysList(str)));
}

/**
 * Parse one or more slash-separated time ranges (e.g. "1:00-2:00/10:00-11:00" or "7:00-10:00")
 */
export function parseTimeSlots(str) {
  if (!str) return [];
  const segments = str
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  const slots = [];
  for (const seg of segments) {
    if (/^TBA$/i.test(seg)) {
      slots.push('TBA');
      continue;
    }
    const m = seg.match(SINGLE_TIME_REGEX);
    if (m) {
      const normalized = m[0]
        .replace(/[–—]/g, '-')
        .replace(/\s*-\s*/g, '-')
        .replace(/\s+/g, '')
        .toUpperCase();
      slots.push(normalized);
    }
  }
  return slots;
}

/**
 * Clean a single room slot (remove COR trailing underscores, stray unit numbers, extra spaces)
 */
function cleanSingleRoom(raw) {
  if (!raw) return 'TBA';
  let r = stripNoise(raw)
    .replace(/_+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  // Remove stray trailing punctuation
  r = r.replace(/^[-,.:;]+|[-,.:;]+$/g, '').trim();
  return r || 'TBA';
}

const ROOM_PREFIX_WORDS = /\b(?:LAB|RM|ROOM|LEC|CLR|BLDG|BUILDING|HALL|FLR|FLOOR|COMLAB|NETLAB|CISCO|MAC\s+LAB)$/i;

/**
 * Strip a trailing course UNITS column value (e.g. "CLR 218_ 1" -> "CLR 218_", "GYM 2" -> "GYM")
 * without ever stripping actual room numbers like "IT LEC 203", "RM 301", or "IT LAB 1".
 */
function stripTrailingUnits(str) {
  const m = str.match(/^(.*?)\s+([0-9](?:\.[05])?)\s*$/);
  if (!m) return str;
  const before = m[1].trim();
  // Keep single-digit room identifiers right after room-type words (e.g. "IT LAB 1", "MAC LAB 2", "RM 3")
  if (ROOM_PREFIX_WORDS.test(before)) return str;
  return before;
}

/**
 * Parse slash-separated room string (e.g. "CLR 204_/Online_ 2" -> ["CLR 204", "Online"])
 */
export function parseRoomSlots(str, { stripUnits = true } = {}) {
  if (!str) return ['TBA'];
  let cleaned = stripNoise(str);
  if (stripUnits) {
    cleaned = stripTrailingUnits(cleaned);
  }
  cleaned = cleaned.trim();

  if (!cleaned) return ['TBA'];

  const rawParts = cleaned.split('/').map((p) => p.trim()).filter(Boolean);
  if (rawParts.length === 0) return ['TBA'];

  const rooms = rawParts.map((part) => cleanSingleRoom(part));

  // If a secondary slot is purely numeric (e.g. "CLR 204/205"), inherit the building prefix
  for (let i = 1; i < rooms.length; i++) {
    if (/^\d+[A-Z]?$/i.test(rooms[i]) && /^([A-Za-z]+\s+)/.test(rooms[0])) {
      const prefix = rooms[0].match(/^([A-Za-z]+\s+)/)[1];
      rooms[i] = `${prefix}${rooms[i]}`;
    }
  }

  return rooms;
}

/**
 * Clean a subject code / name (strips row numbers, underscores, stray punctuation)
 */
function cleanSubject(raw) {
  if (!raw) return 'SUBJECT';
  return stripNoise(raw)
    .replace(/^\d+[\.\)\-:\s]+/, '')
    .replace(/_+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || 'SUBJECT';
}

/**
 * Pair days, times, and rooms index-by-index so multi-session rows like:
 *   INTECH 3203 | T_/F_ | 1:00-2:00/10:00-11:00 | CLR 204_/Online_
 * become:
 *   TUESDAY -> 1:00-2:00 | INTECH 3203 | CLR 204
 *   FRIDAY  -> 10:00-11:00 | INTECH 3203 | Online
 */
function buildEntriesForRow(subjectRaw, daysRaw, timeRaw, roomRaw) {
  const days = Array.isArray(daysRaw) ? daysRaw : parseDaysList(daysRaw);
  if (days.length === 0) return [];

  const times = parseTimeSlots(timeRaw);
  const rooms = parseRoomSlots(roomRaw);
  const subject = cleanSubject(subjectRaw);

  return days.map((day, idx) => ({
    day,
    time: times[idx] ?? times[times.length - 1] ?? 'TBA',
    subject,
    room: rooms[idx] ?? rooms[rooms.length - 1] ?? 'TBA',
  }));
}

/**
 * Detect semester subtitle from COR / Registration Form text (e.g. "2ND SEMESTER SY 2026-2027")
 */
export function extractSemesterFromText(text) {
  if (!text) return null;
  const match = text.match(
    /\b((?:1ST|2ND|3RD|FIRST|SECOND|THIRD|MIDYEAR|SUMMER)\s+(?:SEMESTER|SEM|TERM)(?:\s*(?:SY|AY\.?|A\.Y\.?)?\s*\d{4}\s*[-–]\s*\d{4})?)\b/i
  );
  if (!match) return null;
  return match[1].replace(/\s+/g, ' ').trim().toUpperCase();
}

/**
 * Determine whether a line looks like a wrapped room/units continuation from a PDF/OCR table
 * (e.g. "204_/Online_ 2", "223_/Online_ 3", "Online_ 2", "218_ 1")
 */
function isWrappedContinuationLine(line) {
  if (!line) return false;
  if (IGNORED_LINE_REGEX.test(line) || FEE_LINE_REGEX.test(line)) return false;
  if (SINGLE_TIME_REGEX.test(line)) return false;
  // Don't merge day header lines
  if (/^(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|MON|TUE|WED|THU|THUR|FRI|SAT)S?:?$/i.test(line)) {
    return false;
  }
  // Don't merge if it starts with a new numbered subject row (e.g. "2 INTECH 3200")
  if (/^\d+\s+[A-Z]{2,}\s*\d{3,}/i.test(line)) return false;
  // Matches typical wrapped room continuations: "204_/Online_ 2", "203_/Online_ 3", "Online_", "LAB 1 2"
  return (
    line.includes('_') ||
    line.includes('/') ||
    /\bONLINE\b/i.test(line) ||
    /^\d{2,4}[A-Z]?(?:\s+\d+)?$/i.test(line) ||
    /^(?:CLR|RM|ROOM|LAB|LEC|COMLAB|NETLAB|BLDG)\b/i.test(line)
  );
}

/**
 * Pre-merge wrapped PDF/OCR lines so multi-line room cells like:
 *   "1 INTECH 3200 T_/F_ 4:00-5:00/4:00-5:00 CLR"
 *   "204_/Online_ 2"
 * become:
 *   "1 INTECH 3200 T_/F_ 4:00-5:00/4:00-5:00 CLR 204_/Online_ 2"
 */
function normalizeScheduleLines(text) {
  const rawLines = text
    .split(/\r?\n/)
    .map((l) => stripNoise(l))
    .filter(Boolean);

  const merged = [];
  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];

    // Skip obvious non-schedule headers / fees
    if (IGNORED_LINE_REGEX.test(line) || FEE_LINE_REGEX.test(line)) {
      continue;
    }

    // Handle standalone room prefix on line BEFORE a schedule row (rare PDF.js Y-order edge case)
    if (
      /^(?:CLR|RM|ROOM|IT|COMLAB|NETLAB)$/i.test(line) &&
      i + 1 < rawLines.length &&
      SINGLE_TIME_REGEX.test(rawLines[i + 1])
    ) {
      rawLines[i + 1] = `${rawLines[i + 1]} ${line}`;
      continue;
    }

    // Merge continuation line AFTER a schedule row
    if (
      merged.length > 0 &&
      !line.includes('|') &&
      SINGLE_TIME_REGEX.test(merged[merged.length - 1]) &&
      !merged[merged.length - 1].includes('|') &&
      isWrappedContinuationLine(line)
    ) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${line}`;
      continue;
    }

    merged.push(line);
  }

  return merged;
}

/**
 * Robust Schedule Parser for CLSU Registration Forms (COR), Form 6,
 * pipe-delimited PDF extractions, OCR scans, and pasted manual schedules.
 * Returns an array of { day, time, subject, room } objects.
 */
export function parseScheduleText(text) {
  if (!text || !text.trim()) return [];

  const lines = normalizeScheduleLines(text);
  let currentContextDays = [];
  const results = [];

  for (const cleanLine of lines) {
    if (!cleanLine) continue;

    // 1. Structured Pipe Format emitted by coordinate-aware PDF extractor or power users:
    //    "INTECH 3200 | T_/F_ | 4:00-5:00/4:00-5:00 | CLR 204_/Online_"
    if (cleanLine.includes('|')) {
      const cols = cleanLine.split('|').map((c) => c.trim());
      if (cols.length >= 3) {
        const [subjCol, daysCol, timeCol, roomCol = 'TBA'] = cols;
        const entries = buildEntriesForRow(subjCol, daysCol, timeCol, roomCol);
        results.push(...entries);
        continue;
      }
    }

    // 2. Day Section Header line (e.g. "MONDAY:", "TUESDAY")
    const dayHeaderRegex =
      /^(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|MON|TUE|WED|THU|THUR|FRI|SAT)S?:?$/i;
    if (dayHeaderRegex.test(cleanLine)) {
      currentContextDays = parseDaysList(cleanLine);
      continue;
    }

    // Skip lines that look like timestamps (e.g. "12-04-2026 18:54:45") without a time range
    if (!SINGLE_TIME_REGEX.test(cleanLine) && !/\bTBA\b/i.test(cleanLine)) {
      continue;
    }

    // 3. Locate the contiguous time block (e.g. "4:00-5:00/4:00-5:00", "1:00-2:00/10:00-11:00", "7:00-10:00", "TBA")
    const timeMatch = cleanLine.match(TIME_BLOCK_REGEX);
    if (!timeMatch) continue;

    const timeBlock = timeMatch[0];
    const timeIdx = timeMatch.index;
    const leftPart = cleanLine.slice(0, timeIdx).trim();
    const rightPart = cleanLine.slice(timeIdx + timeBlock.length).trim();

    // Case A: Tabular COR row — Subject + Days sit BEFORE Time, Room (+ Units) sit AFTER Time
    // Example: "1 INTECH 3200 T_/F_" | "4:00-5:00/4:00-5:00" | "CLR 204_/Online_ 2"
    if (leftPart) {
      const leftNoIndex = leftPart.replace(/^\d+[\.\)\-:\s]+/, '').trim();
      const trailingDaysMatch = leftNoIndex.match(TRAILING_DAYS_REGEX);

      if (trailingDaysMatch) {
        const daysStr = trailingDaysMatch[1].trim();
        const subjectPart = leftNoIndex
          .slice(0, leftNoIndex.length - trailingDaysMatch[0].length)
          .trim();

        const days = parseDaysList(daysStr);
        if (days.length > 0 && subjectPart) {
          // Classic COR table row: left has Subject + Days, right has Room (+ Units)
          const entries = buildEntriesForRow(subjectPart, days, timeBlock, rightPart || 'TBA');
          results.push(...entries);
          continue;
        }

        if (days.length > 0 && !subjectPart && rightPart) {
          // Format: "MWF 8:00-9:00 CS 101 RM 204"
          const { subject, room } = splitSubjectAndRoom(rightPart);
          const entries = buildEntriesForRow(subject, days, timeBlock, room);
          results.push(...entries);
          continue;
        }
      }
    }

    // Case B: Context-day or inline-day free-form line
    // Example under "MONDAY:": "11:30 - 1:00 INTECH 3100 IT LEC 203"
    const combinedRemainder = `${leftPart} ${rightPart}`.trim();
    const inlineDayMatch = combinedRemainder.match(
      /\b(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|MON|TUE|WED|THUR|THU|FRI|SAT|MWF|TTH|M_W_F_|M_W_|T_TH_|T_F_|TH_\/F_|T_\/F_|W_\/F_|M_|T_|W_|TH_|F_|S_)\b/gi
    );

    let activeDays = currentContextDays;
    let subjectRoomText = combinedRemainder;

    if (inlineDayMatch && inlineDayMatch.length > 0) {
      const parsedInline = parseDaysList(inlineDayMatch.join(' '));
      if (parsedInline.length > 0) {
        activeDays = parsedInline;
        subjectRoomText = combinedRemainder
          .replace(
            /\b(MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|MON|TUE|WED|THUR|THU|FRI|SAT|MWF|TTH|M_W_F_|M_W_|T_TH_|T_F_|TH_\/F_|T_\/F_|W_\/F_|M_|T_|W_|TH_|F_|S_)\b/gi,
            ''
          )
          .replace(/\s+/g, ' ')
          .trim();
      }
    }

    if (activeDays.length === 0) continue;

    const { subject, room } = splitSubjectAndRoom(subjectRoomText);
    const entries = buildEntriesForRow(subject, activeDays, timeBlock, room);
    results.push(...entries);
  }

  return results;
}

/**
 * Split a free-form "SUBJECT ROOM" string (e.g. "INTECH 3100 IT LEC 203" or "CS 3101 CISCO LAB")
 */
function splitSubjectAndRoom(str) {
  const clean = cleanSubject(str).trim();
  if (!clean) return { subject: 'SUBJECT', room: 'TBA' };

  const subjRoomRegex = /^([A-Z-]+\s*\d+(?:\s+LAB\s*[A-Z]?)?)\s*(.*)$/i;
  const match = clean.match(subjRoomRegex);
  if (match) {
    return {
      subject: match[1].trim(),
      room: match[2].trim() || 'TBA',
    };
  }

  const parts = clean.split(' ');
  if (parts.length > 1) {
    const room = parts.pop();
    return { subject: parts.join(' '), room };
  }
  return { subject: clean, room: 'TBA' };
}

/**
 * Handle Image OCR Upload using Tesseract.js
 */
export async function extractTextFromImage(file, onProgress) {
  if (typeof window.Tesseract === 'undefined') {
    throw new Error('Tesseract.js library not loaded');
  }

  onProgress({ progress: 10, status: 'Initializing OCR engine...' });

  const worker = await window.Tesseract.createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && m.progress) {
        const pct = Math.round(m.progress * 100);
        onProgress({ progress: pct, status: `Recognizing text: ${pct}%` });
      } else if (m.status) {
        onProgress({ status: m.status.charAt(0).toUpperCase() + m.status.slice(1) });
      }
    },
  });

  const ret = await worker.recognize(file);
  await worker.terminate();
  return ret.data.text;
}

/**
 * Coordinate-Aware Table Extractor for PDF.js items on a single PDF page.
 * Specifically solves multi-line wrapped cells (like "CLR" + "204_/Online_")
 * and filters diagonal rotated watermarks ("OFFICIALLY ENROLLED").
 */
export function extractStructuredTextFromPdfItems(rawItems) {
  // 1. Filter out empty strings and rotated watermark text (non-zero skew/rotation transform[1],[2])
  const items = [];
  for (const item of rawItems) {
    const str = (item.str || '').trim();
    if (!str) continue;
    const t = item.transform || [1, 0, 0, 1, 0, 0];
    const isRotated = Math.abs(t[1]) > 0.15 || Math.abs(t[2]) > 0.15;
    if (isRotated) continue;

    const x = t[4];
    const y = t[5];
    const width = item.width || str.length * 5;
    const height = Math.abs(t[3]) || item.height || 10;

    items.push({
      str,
      x,
      y,
      width,
      height,
      xCenter: x + width / 2,
    });
  }

  if (items.length === 0) return '';

  // 2. Group items into visual lines (top-to-bottom: Y descending, then X ascending)
  const sorted = [...items].sort((a, b) => {
    if (Math.abs(b.y - a.y) > 3.5) return b.y - a.y;
    return a.x - b.x;
  });

  const visualLines = [];
  for (const item of sorted) {
    const lastLine = visualLines[visualLines.length - 1];
    if (lastLine && Math.abs(lastLine.y - item.y) <= 3.5) {
      lastLine.items.push(item);
      lastLine.items.sort((a, b) => a.x - b.x);
    } else {
      visualLines.push({ y: item.y, items: [item] });
    }
  }

  // Extract optional semester header line if present anywhere on page
  const allPlainLines = visualLines.map((l) => l.items.map((i) => i.str).join(' '));
  const detectedSemester = extractSemesterFromText(allPlainLines.join('\n'));

  // 3. Detect COR Schedule Table Header Row (contains SUBJECT + DAYS + TIME)
  const headerLineIdx = visualLines.findIndex((line) => {
    const txt = line.items.map((i) => i.str).join(' ').toUpperCase();
    return txt.includes('SUBJECT') && txt.includes('DAYS') && txt.includes('TIME');
  });

  if (headerLineIdx === -1) {
    // Non-tabular PDF: return cleanly sorted top-to-bottom lines
    return allPlainLines.join('\n');
  }

  const headerLine = visualLines[headerLineIdx];
  const headerY = headerLine.y;

  // Locate column header X positions
  const findCol = (matcher) =>
    headerLine.items.find((it) => matcher.test(it.str.toUpperCase()));

  const colNum = findCol(/^#$|^NO\.?$/);
  const colSubject = findCol(/SUBJECT/);
  const colDays = findCol(/^DAYS?$/);
  const colTime = findCol(/^TIME$/);
  const colRoom = findCol(/^ROOM$/);
  const colUnits = findCol(/^UNITS?$/);

  if (!colSubject || !colDays || !colTime) {
    return allPlainLines.join('\n');
  }

  // Locate table footer Y (SCHOLARSHIP, TOTAL UNITS, ASSESSMENT OF FEES, etc.)
  let footerY = -Infinity;
  for (let i = headerLineIdx + 1; i < visualLines.length; i++) {
    const txt = visualLines[i].items.map((it) => it.str).join(' ').toUpperCase();
    if (
      txt.includes('SCHOLARSHIP') ||
      txt.includes('TOTAL UNITS') ||
      txt.includes('ASSESSMENT OF FEES') ||
      txt.includes('TUITION FEE')
    ) {
      footerY = visualLines[i].y;
      break;
    }
  }

  // Collect all items strictly inside the schedule table vertical band
  const tableItems = items.filter((it) => it.y < headerY - 4 && it.y > footerY + 4);

  // Define column X boundaries (handling left-aligned SUBJECT CODE and center-aligned DAYS/TIME/ROOM/UNITS)
  const numSplit = colNum ? (colNum.x + colNum.width + colSubject.x) / 2 : colSubject.x - 10;
  const daysLeftBoundary = colDays.x - 28;
  const timeLeftBoundary = (colDays.xCenter + colTime.xCenter) / 2 - 12;
  const roomLeftBoundary = colRoom ? (colTime.xCenter + colRoom.xCenter) / 2 + 6 : Infinity;
  const unitsLeftBoundary = colUnits && colRoom ? (colRoom.xCenter + colUnits.xCenter) / 2 : Infinity;

  const classifyColumn = (it) => {
    if (colNum && it.xCenter < numSplit) return 'num';
    // Semantic guards near boundaries so wide TIME / long SUBJECT never misclassify
    if (SINGLE_TIME_REGEX.test(it.str) && it.xCenter > colDays.x) return 'time';
    if (
      /^(?:M|T|W|TH|F|S)_?(?:\s*\/\s*(?:M|T|W|TH|F|S)_?)*$/i.test(it.str) &&
      Math.abs(it.xCenter - colDays.xCenter) < 42
    ) {
      return 'days';
    }
    if (colUnits && /^\d+(?:\.\d+)?$/.test(it.str) && it.xCenter >= colUnits.x - 14) {
      return 'units';
    }
    // Use xStart for subject column so long subjects like "INTECH 3200 LAB A" stay in subject
    if (it.x < daysLeftBoundary && it.xCenter < colDays.x - 12) return 'subject';
    if (it.xCenter < timeLeftBoundary) return 'days';
    if (it.xCenter < roomLeftBoundary) return 'time';
    if (it.xCenter < unitsLeftBoundary) return 'room';
    return 'units';
  };

  // Find row anchors using items in the TIME or SUBJECT column (each schedule row has one anchor line)
  const anchorCandidates = tableItems
    .filter((it) => {
      const col = classifyColumn(it);
      return (
        (col === 'time' && (SINGLE_TIME_REGEX.test(it.str) || /^TBA$/i.test(it.str))) ||
        (col === 'days' && parseDaysList(it.str).length > 0)
      );
    })
    .sort((a, b) => b.y - a.y);

  // Cluster anchor Y coordinates within 6pt into distinct rows
  const rowAnchors = [];
  for (const cand of anchorCandidates) {
    const existing = rowAnchors.find((r) => Math.abs(r.y - cand.y) <= 6);
    if (!existing) {
      rowAnchors.push({ y: cand.y, subject: [], days: [], time: [], room: [], units: [] });
    }
  }

  if (rowAnchors.length === 0) {
    return allPlainLines.join('\n');
  }

  rowAnchors.sort((a, b) => b.y - a.y);

  // Compute vertical band ownership [minY, maxY] for each row anchor so wrapped 2-line cells
  // (e.g. "CLR" above row center and "204_/Online_" below row center) attach to the EXACT parent row!
  const avgRowGap =
    rowAnchors.length > 1
      ? (rowAnchors[0].y - rowAnchors[rowAnchors.length - 1].y) / (rowAnchors.length - 1)
      : 26;
  const maxReach = Math.max(16, avgRowGap * 0.72);

  for (const it of tableItems) {
    const col = classifyColumn(it);
    if (col === 'num' || col === 'units') continue;

    // Find closest row anchor vertically
    let bestRow = null;
    let bestDist = Infinity;
    for (const row of rowAnchors) {
      const dist = Math.abs(it.y - row.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestRow = row;
      }
    }

    if (bestRow && bestDist <= maxReach) {
      bestRow[col].push(it);
    }
  }

  const joinCell = (cellItems) => {
    const ordered = [...cellItems].sort((a, b) => {
      if (Math.abs(b.y - a.y) > 3.5) return b.y - a.y;
      return a.x - b.x;
    });
    return stripNoise(ordered.map((i) => i.str).join(' '));
  };

  const outputLines = [];
  if (detectedSemester) {
    outputLines.push(detectedSemester);
  }

  for (const row of rowAnchors) {
    const subj = joinCell(row.subject);
    const days = joinCell(row.days);
    const time = joinCell(row.time);
    const room = joinCell(row.room) || 'TBA';
    if (subj || time) {
      outputLines.push(`${subj || 'SUBJECT'} | ${days} | ${time} | ${room}`);
    }
  }

  return outputLines.join('\n');
}

/**
 * Handle PDF Upload using PDF.js with Coordinate-Aware Table Extraction
 */
export async function extractTextFromPdf(file, onProgress) {
  if (typeof window.pdfjsLib === 'undefined') {
    throw new Error('PDF.js library not loaded');
  }

  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

  onProgress({ progress: 20, status: 'Reading PDF document...' });

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
  const pageTexts = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress({
      progress: Math.round((i / pdf.numPages) * 90),
      status: `Extracting table from page ${i} of ${pdf.numPages}...`,
    });
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const structuredPage = extractStructuredTextFromPdfItems(content.items || []);
    if (structuredPage) {
      pageTexts.push(structuredPage);
    }
  }

  return pageTexts.join('\n');
}
