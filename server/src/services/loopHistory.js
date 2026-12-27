import Habit from '../models/Habit.js';
import HabitEntry from '../models/HabitEntry.js';

const mapping = [
  { position: '001', name: 'Fajr', folder: 'Prayers', test: /الفجر/ },
  { position: '002', name: 'Dhuhr', folder: 'Prayers', test: /الظهر/ },
  { position: '003', name: 'Asr', folder: 'Prayers', test: /العصر/ },
  { position: '004', name: 'Maghrib', folder: 'Prayers', test: /المغرب|للمغرب/ },
  { position: '005', name: 'Isha', folder: 'Prayers', test: /العشاء/ },
  { position: '011', name: 'Deutsch Lernen', folder: 'Learning', test: /Deutsch\s+Lernen/i }
];

function parseCsv(text) {
  const rows = []; let row = []; let field = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(field); field = ''; }
    else if (char === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += char;
  }
  if (field || row.length) { row.push(field.replace(/\r$/, '')); rows.push(row); }
  if (quoted) throw Object.assign(new Error('CSV has an unclosed quoted field.'), { status: 400 });
  return rows;
}
const validDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;
async function findTargetHabit(ownerId, name) {
  const exact = await Habit.findOne({ ownerId, name });
  if (exact) return exact;
  const definition = mapping.find((item) => item.name === name);
  return definition ? Habit.findOne({ ownerId, name: definition.test }) : null;
}

export function parseLoopSources(payload) {
  if (typeof payload?.habitsCsv !== 'string' || !Array.isArray(payload.sources)) throw Object.assign(new Error('Choose the Loop export folder containing Habits.csv and the six selected Checkmarks.csv files.'), { status: 400 });
  const definitions = parseCsv(payload.habitsCsv);
  const headers = definitions.shift();
  if (!headers?.includes('Position') || !headers.includes('Name')) throw Object.assign(new Error('Habits.csv must contain Position and Name columns.'), { status: 400 });
  const positionIndex = headers.indexOf('Position'); const nameIndex = headers.indexOf('Name');
  const defs = new Map(definitions.map((row) => [row[positionIndex], row[nameIndex] || '']));
  const sourceMap = new Map(payload.sources.map((source) => [String(source?.position || ''), source?.csv]));
  const invalid = []; const results = []; let blocked = false;
  for (const item of mapping) {
    const sourceName = defs.get(item.position);
    if (!sourceName || !item.test.test(sourceName)) {
      invalid.push({ position: item.position, message: 'The source habit name does not match the expected prayer or German habit.' });
      blocked = true;
      continue;
    }
    const csv = sourceMap.get(item.position);
    if (typeof csv !== 'string') {
      invalid.push({ position: item.position, message: 'The matching Checkmarks.csv file is missing.' });
      blocked = true;
      continue;
    }
    const rows = parseCsv(csv); const cols = rows.shift();
    if (!cols?.includes('Date') || !cols.includes('Value')) {
      invalid.push({ position: item.position, message: 'Checkmarks.csv must contain Date and Value columns.' });
      blocked = true;
      continue;
    }
    const dateIndex = cols.indexOf('Date'); const valueIndex = cols.indexOf('Value'); const noteIndex = cols.indexOf('Notes');
    const seenDates = new Set(); const entries = []; let skipped = 0;
    rows.forEach((row, offset) => {
      if (!row.some((value) => value !== '')) return;
      const date = row[dateIndex] || ''; const rawStatus = row[valueIndex] || '';
      if (!validDay(date)) { invalid.push({ position: item.position, row: offset + 2, message: 'Invalid date.' }); return; }
      if (seenDates.has(date)) { invalid.push({ position: item.position, row: offset + 2, date, message: 'Duplicate date in source file.' }); return; }
      seenDates.add(date);
      const status = rawStatus === 'YES_MANUAL' ? 'completed' : rawStatus === 'NO' ? 'missed' : rawStatus === 'SKIP' ? 'skipped' : null;
      if (!status) { invalid.push({ position: item.position, row: offset + 2, date, message: 'Unrecognized status.' }); return; }
      const note = noteIndex >= 0 ? String(row[noteIndex] || '') : '';
      if (note.length > 2000) { invalid.push({ position: item.position, row: offset + 2, date, message: 'Note exceeds the 2,000 character limit.' }); return; }
      if (status === 'skipped') skipped++;
      entries.push({ date, status, note });
    });
    results.push({ ...item, sourceName, entries, completed: entries.filter((entry) => entry.status === 'completed').length, missed: entries.filter((entry) => entry.status === 'missed').length, skipped, duplicates: 0, conflicts: 0, toImport: 0, alreadyPresent: 0 });
  }
  return { results, invalid, blocked };
}

export async function previewLoopHistory(ownerId, payload) {
  const parsed = parseLoopSources(payload); let toImport = 0; let alreadyPresent = 0; let conflicts = 0; const selectedIds = [];
  for (const result of parsed.results) {
    const habit = await findTargetHabit(ownerId, result.name);
    if (habit) selectedIds.push(habit._id);
    for (const entry of result.entries) {
      const existing = habit && await HabitEntry.findOne({ ownerId, habitId: habit._id, date: entry.date }).select('status note').lean();
      if (!existing) { result.toImport++; toImport++; }
      else if (existing.status === entry.status && (existing.note || '') === entry.note) { result.alreadyPresent++; alreadyPresent++; }
      else { result.conflicts++; conflicts++; }
    }
  }
  const toArchive = await Habit.find({ ownerId, archivedAt: null, _id: { $nin: selectedIds } }).select('name folder').sort({ folder: 1, name: 1 }).lean();
  return { habits: parsed.results.map(({ position, sourceName, name, folder, completed, missed, skipped, toImport: count, alreadyPresent: duplicates, conflicts: conflictCount }) => ({ position, sourceName, name, folder, completed, missed, skipped, toImport: count, alreadyPresent: duplicates, conflicts: conflictCount })), invalid: parsed.invalid.slice(0, 50), invalidCount: parsed.invalid.length, canCommit: !parsed.blocked, toImport, alreadyPresent, conflicts, toArchive: toArchive.map(({ name, folder }) => ({ name, folder })), totalRows: parsed.results.reduce((sum, item) => sum + item.completed + item.missed + item.skipped, 0) + parsed.invalid.length };
}

export async function commitLoopHistory(ownerId, payload) {
  const parsed = parseLoopSources(payload); let imported = 0; let duplicates = 0; let conflicts = 0; const selectedIds = [];
  if (parsed.blocked) throw Object.assign(new Error('The selected export is missing a required CSV or a source habit name does not match. Nothing was imported.'), { status: 400 });
  for (const item of parsed.results) {
    let habit = await findTargetHabit(ownerId, item.name);
    if (habit) { habit.name = item.name; habit.folder = item.folder; habit.archivedAt = null; await habit.save(); }
    else habit = await Habit.create({ ownerId, name: item.name, folder: item.folder });
    selectedIds.push(habit._id);
    for (const entry of item.entries) {
      const existing = await HabitEntry.findOne({ ownerId, habitId: habit._id, date: entry.date }).select('status note').lean();
      if (existing) {
        if (existing.status === entry.status && (existing.note || '') === entry.note) duplicates++;
        else conflicts++;
        continue;
      }
      try { await HabitEntry.create({ ownerId, habitId: habit._id, date: entry.date, status: entry.status, note: entry.note, source: 'import' }); imported++; }
      catch (error) { if (error.code !== 11000) throw error; duplicates++; }
    }
  }
  const archived = await Habit.updateMany({ ownerId, archivedAt: null, _id: { $nin: selectedIds } }, { $set: { archivedAt: new Date() } });
  return { imported, duplicates, conflicts, archived: archived.modifiedCount, invalid: parsed.invalid.slice(0, 50), invalidCount: parsed.invalid.length, habits: parsed.results.map(({ name, folder, completed, missed, skipped }) => ({ name, folder, completed, missed, skipped })) };
}
