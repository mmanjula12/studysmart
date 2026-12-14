import { describe, expect, it } from 'vitest';
import { formatClock, formatMinutes } from './format';

describe('format', () => {
  it('formats minutes', () => {
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(60)).toBe('1 h');
    expect(formatMinutes(150)).toBe('2 h 30 min');
  });
  it('formats a clock', () => {
    expect(formatClock(1500)).toBe('25:00');
    expect(formatClock(67)).toBe('1:07');
    expect(formatClock(-3)).toBe('0:00');
  });
});
