import { describe, expect, it } from 'vitest';
import { dayLabel, money, pluralize, timeAgo } from './format';

describe('format', () => {
  it('formats money in UGX with grouping', () => {
    expect(money(1234567)).toMatch(/^UGX 1.234.567$/);
    expect(money(0)).toBe('UGX 0');
  });

  it('labels days and pluralizes', () => {
    expect(dayLabel('wednesday')).toBe('Wednesday');
    expect(pluralize(1, 'meal')).toBe('1 meal');
    expect(pluralize(3, 'meal')).toBe('3 meals');
  });

  it('describes relative time', () => {
    const now = Date.parse('2026-06-17T12:00:00Z');
    expect(timeAgo('2026-06-17T11:59:50Z', now)).toBe('just now');
    expect(timeAgo('2026-06-17T11:50:00Z', now)).toBe('10 min ago');
    expect(timeAgo('2026-06-17T09:00:00Z', now)).toBe('3 h ago');
    expect(timeAgo('2026-06-16T10:00:00Z', now)).toBe('yesterday');
  });
});
