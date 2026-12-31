import { describe, expect, it } from 'vitest';
import { toTrad } from '../lib/engines/auspiciousDates';
import { buildIcs } from '../lib/export/ics';
import { ELEMENT_AURA } from '../lib/aura';

describe('UI utilities (local, zero-cloud)', () => {
  it('converts Simplified Huangli text to Traditional Chinese', () => {
    expect(toTrad('栽种')).toBe('栽種');
    expect(toTrad('理发')).toBe('理髮');
    expect(toTrad('造庙')).toBe('造廟');
    expect(toTrad('腊')).toBe('臘');
    expect(toTrad('开市交易立券纳财')).toBe('開市交易立券納財');
    expect(toTrad('诸事不宜')).toBe('諸事不宜');
    expect(toTrad('平治道涂')).toBe('平治道塗');
  });

  it('builds a valid all-day iCalendar file', () => {
    const ics = buildIcs(
      [{ uid: 'a1', title: 'Golden, Date; test', date: '2026-12-31', description: 'line1\nline2' }],
      'Test'
    );
    expect(ics.startsWith('BEGIN:VCALENDAR')).toBe(true);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231');
    expect(ics).toContain('DTEND;VALUE=DATE:20270101'); // rolls over the year correctly
    expect(ics).toContain('SUMMARY:Golden\\, Date\\; test');
    expect(ics).toContain('DESCRIPTION:line1\\nline2');
    expect(ics.trim().endsWith('END:VCALENDAR')).toBe(true);
  });

  it('defines an aura palette for all five elements', () => {
    expect(Object.keys(ELEMENT_AURA).sort()).toEqual(['Earth', 'Fire', 'Metal', 'Water', 'Wood']);
  });
});
